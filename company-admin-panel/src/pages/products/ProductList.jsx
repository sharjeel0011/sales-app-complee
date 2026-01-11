import React, { useState } from 'react';
import ProductFilters from '../../Component/products/ProductFilters';
import ProductCard from '../../Component/products/ProductCard';
import ProductForm from '../../Component/products/ProductForm';

// Mock data
const mockProducts = [
  {
    id: 1,
    name: 'Coca Cola 750ml',
    sku: 'CC-750-MUM',
    category: 'Beverages',
    price: 45,
    stock: 125,
    status: 'Active',
    cities: ['Mumbai', 'Delhi', 'Bangalore'],
    updatedDate: '2024-01-20'
  },
  {
    id: 2,
    name: 'Lays Potato Chips',
    sku: 'LP-150-ALL',
    category: 'Snacks', 
    price: 20,
    stock: 8,
    status: 'Active',
    cities: ['Mumbai', 'Delhi', 'Chennai', 'Kolkata'],
    updatedDate: '2024-01-19'
  },
  {
    id: 3,
    name: 'Dairy Milk Chocolate',
    sku: 'DM-100-DEL',
    category: 'Snacks',
    price: 35,
    stock: 0,
    status: 'Inactive',
    cities: ['Delhi', 'Bangalore'],
    updatedDate: '2024-01-18'
  }
];

export default function ProductList() {
  const [products, setProducts] = useState(mockProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || product.status === selectedStatus;
    const matchesCity = selectedCity === 'All' || product.cities.includes(selectedCity);
    
    return matchesSearch && matchesCategory && matchesStatus && matchesCity;
  });

  const handleDelete = (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(product => product.id !== productId));
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleSave = (productData) => {
    if (editingProduct) {
      // Update existing product
      setProducts(products.map(product => 
        product.id === editingProduct.id 
          ? { ...product, ...productData, id: editingProduct.id }
          : product
      ));
    } else {
      // Add new product
      const newProduct = {
        ...productData,
        id: Math.max(...products.map(p => p.id)) + 1
      };
      setProducts([...products, newProduct]);
    }
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
        <p className="text-gray-600">Manage company products and pricing</p>
      </div>

      {/* Filters Component */}
      <ProductFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        onAddProduct={handleAdd}
      />

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border">
          <div className="text-gray-400 text-lg mb-2">No products found</div>
          <div className="text-gray-500">Create your first product to get started</div>
        </div>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <ProductForm
          product={editingProduct}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}