const Product = require("../models/Product");

const getProducts = async (req, res) => {
  try {
    const keyword = req.query.keyword || "";
    const minPrice = Number(req.query.minPrice) || 0;
    const maxPrice = Number(req.query.maxPrice) || 1000000;
    const sort = req.query.sort || "price";

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const pipeline = [
      {
        $match: {
          name: { $regex: keyword, $options: "i" },
          price: { $gte: minPrice, $lte: maxPrice }
        }
      },
      {
        $sort: { [sort]: 1 }
      },
      {
        $skip: limit * (page - 1)
      },
      {
        $limit: limit
      }
    ];

    const products = await Product.aggregate(pipeline);

    const count = await Product.countDocuments({
      name: { $regex: keyword, $options: "i" },
      price: { $gte: minPrice, $lte: maxPrice }
    });

    res.json({
      products,
      page,
      pages: Math.ceil(count / limit)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, price, description } = req.body;

    const product = new Product({
      name,
      price,
      description
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, price, description } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name || product.name;
      product.price = price || product.price;
      product.description = description || product.description;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await product.deleteOne();
      res.json({ message: "Product deleted successfully" });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};