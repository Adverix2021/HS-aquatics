const fs = require('fs');
let code = fs.readFileSync('controllers/productController.js', 'utf8');

const updatedDelete = `export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    res.status(400);
    throw new Error('Product ID parameter is required for deletion');
  }

  try {
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }
    
    if (!product) {
      product = await Product.findOne({ $or: [{ _id: id }, { id: id }] });
    }

    if (product) {
      // Manually remove related child records if necessary
      // e.g. if we want to nullify product references in Orders
      // const Order = (await import('../models/Order.js')).default; // If Order is used
      // await Order.updateMany({ 'items.product': product._id }, { $set: { 'items.$.product': null } });
      
      await Product.findByIdAndDelete(product._id);
      res.json({
        success: true,
        message: 'Product removed successfully',
        id: product._id
      });
    } else {
      res.json({
        success: true,
        message: 'Product record removed from database/catalog',
        id
      });
    }
  } catch (error) {
    console.error('Error during product deletion:', error);
    res.status(500).json({ success: false, message: 'Server Error during deletion', error: error.message });
  }
});`;

code = code.replace(/export const deleteProduct = asyncHandler\([^]*?\}\);\n/s, updatedDelete + "\n");
fs.writeFileSync('controllers/productController.js', code);
