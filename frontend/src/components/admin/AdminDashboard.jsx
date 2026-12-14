import React, { useState, useEffect, useMemo } from 'react';
import { Package, Plus, DollarSign, Users, Edit, Trash2, MessageSquare, Newspaper } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Badge from '../ui/Badge';
import { formatPrice } from '../../utils/helpers';
import { apiCall, API_ENDPOINTS } from '../../utils/api.js';

const AdminDashboard = ({ products, orders: mockOrders, usersList, addProduct, updateProduct, deleteProduct, navigate, showToast, loadingProducts }) => {
  const [tab, setTab] = useState('products'); // products, orders, users, add, user-profile, add-user
  const [editingProduct, setEditingProduct] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Product details state
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Payment details modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [loadingPayment, setLoadingPayment] = useState(false);

  // Delete confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // Delete user modal state
  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Contact messages state
  const [contactMessages, setContactMessages] = useState([]);
  const [loadingContactMessages, setLoadingContactMessages] = useState(false);
  const [contactStatusFilter, setContactStatusFilter] = useState('');
  const [contactDateFilter, setContactDateFilter] = useState('');
  const [selectedContactMessage, setSelectedContactMessage] = useState(null);
  const [replyForm, setReplyForm] = useState({
    subject: '',
    content: '',
    links: ''
  });

  // News state
  const [newsForm, setNewsForm] = useState({
    subject: '',
    content: '',
    links: ''
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;

  // Pagination state for products
  const [currentProductPage, setCurrentProductPage] = useState(1);
  const productsPerPage = 10;

  // Dynamically generate categories from products data
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(products.map(p => p.category))];
    return uniqueCategories.sort();
  }, [products]);

  const filteredOrders = useMemo(() => {
    let filtered = adminOrders.filter(order => {
      const matchesStatus = !statusFilter || order.status === statusFilter;
      const matchesDate = !dateFilter || new Date(order.orderDate).toDateString() === new Date(dateFilter).toDateString();
      return matchesStatus && matchesDate;
    });
    // Sort: non-delivered orders first (by date desc), then delivered orders (by date desc)
    filtered.sort((a, b) => {
      if (a.status === 'DELIVERED' && b.status !== 'DELIVERED') return 1;
      if (b.status === 'DELIVERED' && a.status !== 'DELIVERED') return -1;
      return new Date(b.orderDate) - new Date(a.orderDate);
    });
    return filtered;
  }, [adminOrders, statusFilter, dateFilter]);

  const filteredContactMessages = useMemo(() => {
    let filtered = contactMessages.filter(message => {
      const matchesStatus = !contactStatusFilter || message.status === contactStatusFilter;
      const matchesDate = !contactDateFilter || new Date(message.createdAt).toDateString() === new Date(contactDateFilter).toDateString();
      return matchesStatus && matchesDate;
    });
    // Sort by date descending (newest first)
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return filtered;
  }, [contactMessages, contactStatusFilter, contactDateFilter]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const startIndex = (currentPage - 1) * ordersPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + ordersPerPage);

  // Pagination calculations for products
  const totalProductPages = Math.ceil(products.length / productsPerPage);
  const startProductIndex = (currentProductPage - 1) * productsPerPage;
  const paginatedProducts = products.slice(startProductIndex, startProductIndex + productsPerPage);

  // Form State for Add/Edit
  const [form, setForm] = useState(() => {
    const defaultCategory = categories.length > 0 ? categories[0] : '';
    return { name: '', price: '', category: defaultCategory, imageUrl: '', description: '', stockQuantity: '', status: 'ACTIVE' };
  });
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  // User Form State
  const initialUserForm = { email: '', username: '', password: '', fullName: '', address: '', phoneNumber: '' };
  const [userForm, setUserForm] = useState(initialUserForm);

  useEffect(() => {
    if (editingProduct) {
      setForm(editingProduct);
      setIsAddingNewCategory(false); // Reset category mode when editing
    } else {
      const defaultCategory = categories.length > 0 ? categories[0] : '';
      setForm({ name: '', price: '', category: defaultCategory, imageUrl: '', description: '', stockQuantity: '', status: 'ACTIVE' });
      setIsAddingNewCategory(false);
    }
  }, [editingProduct, categories]);

  useEffect(() => {
    // Reset form and editing state when switching to add tab
    if (tab === 'add') {
      const defaultCategory = categories.length > 0 ? categories[0] : '';
      setForm({ name: '', price: '', category: defaultCategory, imageUrl: '', description: '', stockQuantity: '', status: 'ACTIVE' });
      setEditingProduct(null);
      setIsAddingNewCategory(false);
    }
  }, [tab, categories]);

  useEffect(() => {
    fetchUsers();
    fetchOrders();
    fetchContactMessages();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFilter]);

  useEffect(() => {
    setCurrentProductPage(1);
  }, [products]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await apiCall(API_ENDPOINTS.ADMIN_USERS);
      setUsers(response);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const response = await apiCall(API_ENDPOINTS.ADMIN_ALL_ORDERS);
      setAdminOrders(response);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setAdminOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchContactMessages = async () => {
    setLoadingContactMessages(true);
    try {
      const response = await apiCall(API_ENDPOINTS.ADMIN_CONTACT_MESSAGES);
      setContactMessages(response);
    } catch (error) {
      console.error('Failed to fetch contact messages:', error);
      setContactMessages([]);
    } finally {
      setLoadingContactMessages(false);
    }
  };

  const fetchPaymentDetails = async (orderId) => {
    setLoadingPayment(true);
    try {
      const response = await apiCall(API_ENDPOINTS.ADMIN_PAYMENT_DETAILS(orderId));
      setPaymentDetails(response);
      setSelectedOrder(orderId);
      setShowPaymentModal(true);
    } catch (error) {
      showToast('Failed to fetch payment details', 'danger');
    } finally {
      setLoadingPayment(false);
    }
  };

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setTab('user-profile');
  };

  const handleBackToUsers = () => {
    setSelectedUser(null);
    setTab('users');
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setTab('product-details');
  };

  const handleBackToProducts = () => {
    setSelectedProduct(null);
    setTab('products');
  };

  const handleContactMessageClick = (message) => {
    setSelectedContactMessage(message);
    setTab('contact-message-details');
  };

  const handleBackToContactMessages = () => {
    setSelectedContactMessage(null);
    setTab('contact-messages');
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    try {
      const replyData = {
        contactId: selectedContactMessage.contactId,
        subject: replyForm.subject,
        content: replyForm.content,
        imageLinks: replyForm.links ? replyForm.links.split(',').map(link => link.trim()) : []
      };

      await apiCall(API_ENDPOINTS.ADMIN_SEND_CONTACT_REPLY, {
        method: 'POST',
        body: JSON.stringify(replyData)
      });

      // Update the status of the replied message in the local state
      setContactMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.contactId === selectedContactMessage.contactId
            ? { ...msg, status: 'READ' }
            : msg
        )
      );

      showToast('Reply sent successfully', 'success');
      setReplyForm({ subject: '', content: '', links: '' });
      handleBackToContactMessages();
    } catch (error) {
      console.error('Failed to send reply:', error);
      showToast('Failed to send reply. Please try again.', 'danger');
    }
  };

  const handleSendNews = async (e) => {
    e.preventDefault();
    try {
      const newsData = {
        subject: newsForm.subject,
        content: newsForm.content,
        imageLinks: newsForm.links ? newsForm.links.split(',').map(link => link.trim()) : []
      };

      await apiCall(API_ENDPOINTS.ADMIN_SEND_NEWS, {
        method: 'POST',
        body: JSON.stringify(newsData)
      });

      showToast('News sent successfully to all subscribers', 'success');
      setNewsForm({ subject: '', content: '', links: '' });
    } catch (error) {
      console.error('Failed to send news:', error);
      showToast('Failed to send news. Please try again.', 'danger');
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      const result = await deleteProduct(productToDelete.productId);
      setShowDeleteModal(false);
      setProductToDelete(null);
      if (result === "Product deleted successfully") {
        showToast(result, 'success');
      } else if (result.includes("active orders")) {
        showToast("Product has active orders and cannot be deleted.", 'danger');
      } else if (result.includes("cart")) {
        showToast("Product is in a user's cart and cannot be deleted.", 'danger');
      } else {
        showToast(result, 'danger');
      }
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setProductToDelete(null);
  };

  const handleDeleteUserClick = (user) => {
    setUserToDelete(user);
    setShowDeleteUserModal(true);
  };

  const handleConfirmDeleteUser = async () => {
    if (userToDelete) {
      try {
        await apiCall(API_ENDPOINTS.ADMIN_DELETE_USER(userToDelete.userId), {
          method: 'DELETE'
        });
        setShowDeleteUserModal(false);
        setUserToDelete(null);
        showToast('User deleted successfully', 'success');
        fetchUsers(); // Refresh users list
      } catch (error) {
        console.error('Failed to delete user:', error);
        showToast(error.message || 'Failed to delete user', 'danger');
      }
    }
  };

  const handleCancelDeleteUser = () => {
    setShowDeleteUserModal(false);
    setUserToDelete(null);
  };

  const markOrderConfirmed = async (orderId) => {
    try {
      await apiCall(API_ENDPOINTS.ADMIN_MARK_CONFIRMED, {
        method: 'POST',
        body: JSON.stringify({ orderId })
      });
      showToast('Order marked as confirmed', 'success');
      fetchOrders();
    } catch (error) {
      showToast('Failed to mark order as confirmed', 'danger');
    }
  };

  const markOrderShipped = async (orderId) => {
    try {
      await apiCall(API_ENDPOINTS.ADMIN_MARK_SHIPPED, {
        method: 'POST',
        body: JSON.stringify({ orderId })
      });
      showToast('Order marked as shipped', 'success');
      fetchOrders();
    } catch (error) {
      showToast('Failed to mark order as shipped', 'danger');
    }
  };

  const markOrderDelivered = async (orderId) => {
    try {
      await apiCall(API_ENDPOINTS.ADMIN_MARK_DELIVERED, {
        method: 'POST',
        body: JSON.stringify({ orderId })
      });
      showToast('Order marked as delivered', 'success');
      fetchOrders();
    } catch (error) {
      showToast('Failed to mark order as delivered', 'danger');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await apiCall(API_ENDPOINTS.ADMIN_CREATE_USER, {
        method: 'POST',
        body: JSON.stringify(userForm)
      });
      setUserForm(initialUserForm);
      setTab('users');
      fetchUsers(); // Refresh users list
      showToast('New user account created successfully');
    } catch (error) {
      console.error('Failed to create user:', error);
      showToast('Failed to create user account. Please try again.', 'danger');
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      category: form.category,
      imageUrl: form.imageUrl || 'https://via.placeholder.com/400',
      description: form.description,
      status: tab === 'add' ? 'ACTIVE' : form.status
    };

    if (tab === 'add') {
      // Always create new product when in add tab
      await addProduct(payload);
    } else if (editingProduct) {
      // Update existing product when editing in products tab
      await updateProduct({ ...payload, productId: editingProduct.productId });
      setEditingProduct(null);
    }
    
    setForm({ name: '', price: '', category: categories.length > 0 ? categories[0] : '', imageUrl: '', description: '', stockQuantity: '', status: 'ACTIVE' });
    setIsAddingNewCategory(false);
    setTab('products');
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-zinc-50">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-zinc-900 text-zinc-400 flex-shrink-0">
        <div className="p-6 text-white font-bold text-xl tracking-wider">ADMIN PANEL</div>
        <nav className="flex flex-col gap-1 p-4">
          <button onClick={() => setTab('products')} className={`text-left px-4 py-3 rounded-md flex items-center gap-3 ${tab === 'products' ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 hover:text-white'}`}>
            <Package size={18}/> Products
          </button>
          <button onClick={() => setTab('add')} className={`text-left px-4 py-3 rounded-md flex items-center gap-3 ${tab === 'add' ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 hover:text-white'}`}>
            <Plus size={18}/> Add Product
          </button>
          <button onClick={() => setTab('orders')} className={`text-left px-4 py-3 rounded-md flex items-center gap-3 ${tab === 'orders' ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 hover:text-white'}`}>
            <DollarSign size={18}/> Orders ({adminOrders.length})
          </button>
          <button onClick={() => setTab('users')} className={`text-left px-4 py-3 rounded-md flex items-center gap-3 ${tab === 'users' ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 hover:text-white'}`}>
            <Users size={18}/> Users ({users.length})
          </button>
          <button onClick={() => setTab('contact-messages')} className={`text-left px-4 py-3 rounded-md flex items-center gap-3 ${tab === 'contact-messages' ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 hover:text-white'}`}>
            <MessageSquare size={18}/> Contact Messages ({contactMessages.length})
          </button>
          <button onClick={() => setTab('news')} className={`text-left px-4 py-3 rounded-md flex items-center gap-3 ${tab === 'news' ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 hover:text-white'}`}>
            <Newspaper size={18}/> News
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-zinc-800 capitalize">
            {(() => {
              if (tab === 'add') return 'Add New Product';
              if (tab === 'products' && editingProduct) return 'Edit Product';
              if (tab === 'user-profile') return 'User Profile';
              if (tab === 'product-details') return 'Product Details';
              if (tab === 'contact-message-details') return 'Contact Message Details';
              if (tab === 'contact-reply') return 'Reply to Contact Message';
              if (tab === 'news') return 'Send News';
              return `${tab.replace('-', ' ')} Management`;
            })()}
          </h2>
          <Button variant="outline" onClick={() => navigate('/')}>Exit Dashboard</Button>
        </header>

        <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
          
          {/* PRODUCT LIST */}
          {tab === 'products' && !editingProduct && (
            <div className="overflow-x-auto">
              {loadingProducts ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 mx-auto mb-4"></div>
                  <p className="text-zinc-500">Loading products...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-zinc-500">No products found. Add your first product!</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-100 text-xs text-zinc-500 uppercase">
                      <th className="p-4">Product</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50">
                    {paginatedProducts.map(p => (
                      <tr key={p.productId} className="hover:bg-zinc-50 transition-colors cursor-pointer" onClick={() => handleProductClick(p)}>
                        <td className="p-4 flex items-center gap-3">
                          <img src={p.imageUrl || p.image} className="w-10 h-10 object-cover rounded bg-zinc-100"/>
                          <span className="font-medium text-sm">{p.name}</span>
                        </td>
                        <td className="p-4 text-sm text-zinc-600">{p.category}</td>
                        <td className="p-4 text-sm font-medium">{formatPrice(p.price)}</td>
                        <td className="p-4 text-sm">{p.stockQuantity}</td>
                        <td className="p-4 text-sm"><Badge variant={p.status === 'ACTIVE' ? 'success' : 'warning'}>{p.status}</Badge></td>
                        <td className="p-4 flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => setEditingProduct(p)} className="p-2 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 rounded"><Edit size={16}/></button>
                          <button 
                            onClick={() => handleDeleteClick(p)} 
                            className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 size={16}/>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Pagination for Products */}
          {totalProductPages > 1 && tab === 'products' && !editingProduct && (
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-zinc-500">
                Showing {startProductIndex + 1} to {Math.min(startProductIndex + productsPerPage, products.length)} of {products.length} products
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setCurrentProductPage(prev => Math.max(prev - 1, 1))} 
                  disabled={currentProductPage === 1}
                >
                  Previous
                </Button>
                <span className="px-3 py-1 text-sm">Page {currentProductPage} of {totalProductPages}</span>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setCurrentProductPage(prev => Math.min(prev + 1, totalProductPages))} 
                  disabled={currentProductPage === totalProductPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* EDIT PRODUCT FORM */}
          {tab === 'products' && editingProduct && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-zinc-800">Edit Product</h3>
                <Button variant="secondary" onClick={() => { setEditingProduct(null); setIsAddingNewCategory(false); }}>Cancel</Button>
              </div>
              
              <form onSubmit={handleProductSubmit} className="max-w-xl mx-auto space-y-4">
                <Input label="Product Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Price ($)" type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
                  <Input label="Stock Qty" type="number" value={form.stockQuantity} onChange={e => setForm({...form, stockQuantity: e.target.value})} required />
                </div>
                <div>
                   <label className="block text-sm font-medium text-zinc-700 mb-1">Category</label>
                   {!isAddingNewCategory ? (
                     <div className="space-y-2">
                       <select 
                         className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                         value={form.category}
                         onChange={e => {
                           if (e.target.value === '__add_new__') {
                             setIsAddingNewCategory(true);
                             setForm({...form, category: ''});
                           } else {
                             setForm({...form, category: e.target.value});
                           }
                         }}
                       >
                       {categories.map(c => <option key={c} value={c}>{c}</option>)}
                       <option value="__add_new__">+ Add New Category</option>
                     </select>
                   </div>
                 ) : (
                   <div className="space-y-2">
                     <Input 
                       label="New Category Name" 
                       value={form.category} 
                       onChange={e => setForm({...form, category: e.target.value})} 
                       placeholder="Enter category name"
                       required 
                     />
                     <button 
                       type="button"
                       onClick={() => {
                         setIsAddingNewCategory(false);
                         setForm({...form, category: categories.length > 0 ? categories[0] : ''});
                       }}
                       className="text-sm text-zinc-600 hover:text-zinc-900 underline"
                     >
                       Cancel - Select Existing Category
                     </button>
                   </div>
                 )}
                </div>
                <Input label="Image URL" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} placeholder="https://..." />
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Description</label>
                  <textarea 
                    className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 h-32 resize-none"
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Status</label>
                  <select 
                    className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                    value={form.status}
                    onChange={e => setForm({...form, status: e.target.value})}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
                <div className="flex gap-4 pt-4">
                  <Button type="submit" className="flex-1">Update Product</Button>
                  <Button variant="secondary" onClick={() => { setEditingProduct(null); setIsAddingNewCategory(false); }}>Cancel</Button>
                </div>
              </form>
            </div>
          )}          {/* ADD PRODUCT FORM */}
          {tab === 'add' && (
            <form onSubmit={handleProductSubmit} className="max-w-xl mx-auto space-y-4">
              <Input label="Product Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Price ($)" type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
                <Input label="Stock Qty" type="number" value={form.stockQuantity} onChange={e => setForm({...form, stockQuantity: e.target.value})} required />
              </div>
              <div>
                 <label className="block text-sm font-medium text-zinc-700 mb-1">Category</label>
                 {!isAddingNewCategory ? (
                   <div className="space-y-2">
                     <select 
                       className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                       value={form.category}
                       onChange={e => {
                         if (e.target.value === '__add_new__') {
                           setIsAddingNewCategory(true);
                           setForm({...form, category: ''});
                         } else {
                           setForm({...form, category: e.target.value});
                         }
                       }}
                     >
                       {categories.map(c => <option key={c} value={c}>{c}</option>)}
                       <option value="__add_new__">+ Add New Category</option>
                     </select>
                   </div>
                 ) : (
                   <div className="space-y-2">
                     <Input 
                       label="New Category Name" 
                       value={form.category} 
                       onChange={e => setForm({...form, category: e.target.value})} 
                       placeholder="Enter category name"
                       required 
                     />
                     <button 
                       type="button"
                       onClick={() => {
                         setIsAddingNewCategory(false);
                         setForm({...form, category: categories.length > 0 ? categories[0] : ''});
                       }}
                       className="text-sm text-zinc-600 hover:text-zinc-900 underline"
                     >
                       Cancel - Select Existing Category
                     </button>
                   </div>
                 )}
              </div>
              <Input label="Image URL" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} placeholder="https://..." />
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Description</label>
                <textarea 
                  className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 h-32 resize-none"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  required
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1">Create Product</Button>
                <Button variant="secondary" onClick={() => { 
                  const defaultCategory = categories.length > 0 ? categories[0] : '';
                  setForm({ name: '', price: '', category: defaultCategory, imageUrl: '', description: '', stockQuantity: '', status: 'ACTIVE' }); 
                  setIsAddingNewCategory(false); 
                  setTab('products'); 
                }}>Cancel</Button>
              </div>
            </form>
          )}

          {/* ORDERS TABLE */}
          {tab === 'orders' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-zinc-800">Orders Management</h3>
                <div className="flex gap-4">
                  <select 
                    className="px-4 py-2 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                  <input 
                    type="date" 
                    className="px-4 py-2 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                    value={dateFilter}
                    onChange={e => setDateFilter(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
               {loadingOrders ? (
                 <div className="text-center py-8">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 mx-auto mb-4"></div>
                   <p className="text-zinc-500">Loading orders...</p>
                 </div>
               ) : filteredOrders.length === 0 ? (
                 <p className="text-zinc-500">No orders found.</p>
               ) : (
                 <table className="w-full text-left">
                   <thead>
                     <tr className="border-b border-zinc-100 text-xs text-zinc-500 uppercase">
                       <th className="p-4">Order ID</th>
                       <th className="p-4">Date</th>
                       <th className="p-4">Customer</th>
                       <th className="p-4">Items</th>
                       <th className="p-4">Total</th>
                       <th className="p-4">Status</th>
                       <th className="p-4">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-50 text-sm">
                     {paginatedOrders.map(order => (
                       <tr 
                         key={order.orderId} 
                         className={order.status !== 'PENDING' ? 'hover:bg-zinc-50 cursor-pointer transition-colors' : ''}
                         onClick={order.status !== 'PENDING' ? () => fetchPaymentDetails(order.orderId) : undefined}
                       >
                         <td className="p-4 font-mono text-blue-600 hover:text-blue-800">#{order.orderId}</td>
                         <td className="p-4 text-zinc-500">{new Date(order.orderDate).toLocaleDateString()}</td>
                         <td className="p-4">
                           <div className="font-medium">{order.userFullName}</div>
                           <div className="text-xs text-zinc-400">{order.userEmail}</div>
                         </td>
                         <td className="p-4 text-zinc-600">
                           {order.items.map(item => (
                             <div key={item.productId}>
                               {item.quantity}x {item.productName}
                             </div>
                           ))}
                         </td>
                         <td className="p-4 font-bold">{formatPrice(order.totalAmount)}</td>
                         <td className="p-4"><Badge variant={order.status === 'DELIVERED' ? 'success' : 'warning'}>{order.status}</Badge></td>
                         <td className="p-4">
                           {order.status === 'PROCESSING' && (
                             <Button size="sm" onClick={(e) => { e.stopPropagation(); markOrderConfirmed(order.orderId); }}>Mark Confirmed</Button>
                           )}
                           {order.status === 'CONFIRMED' && (
                             <Button size="sm" onClick={(e) => { e.stopPropagation(); markOrderShipped(order.orderId); }}>Mark Shipped</Button>
                           )}
                           {order.status === 'SHIPPED' && (
                             <Button size="sm" onClick={(e) => { e.stopPropagation(); markOrderDelivered(order.orderId); }}>Mark Delivered</Button>
                           )}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                  <div className="text-sm text-zinc-500">
                    Showing {startIndex + 1} to {Math.min(startIndex + ordersPerPage, filteredOrders.length)} of {filteredOrders.length} orders
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="px-3 py-1 text-sm">Page {currentPage} of {totalPages}</span>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

           {/* USERS TABLE */}
           {tab === 'users' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-zinc-800">Users Management</h3>
                <Button onClick={() => setTab('add-user')}>Add New User</Button>
              </div>
              
              <div className="overflow-x-auto">
               {loadingUsers ? (
                 <div className="text-center py-8">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 mx-auto mb-4"></div>
                   <p className="text-zinc-500">Loading users...</p>
                 </div>
               ) : (
                 <table className="w-full text-left">
                   <thead>
                     <tr className="border-b border-zinc-100 text-xs text-zinc-500 uppercase">
                       <th className="p-4">User</th>
                       <th className="p-4">Role</th>
                       <th className="p-4">Status</th>
                       <th className="p-4">Contact</th>
                       <th className="p-4 text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-50 text-sm">
                     {users.map(u => (
                       <tr key={u.userId} className="hover:bg-zinc-50 transition-colors">
                         <td className="p-4 cursor-pointer" onClick={() => handleUserClick(u)}>
                           <div className="font-medium">{u.username}</div>
                           <div className="text-zinc-500 text-xs">{u.fullName}</div>
                         </td>
                         <td className="p-4"><Badge variant={u.role === 'ADMIN' ? 'neutral' : 'success'}>{u.role}</Badge></td>
                         <td className="p-4"><Badge variant={u.status === 'ACTIVE' ? 'success' : 'warning'}>{u.status}</Badge></td>
                         <td className="p-4">
                           <div className="text-zinc-600 text-xs">{u.email}</div>
                           <div className="text-zinc-500 text-xs">{u.phoneNumber}</div>
                           <div className="text-zinc-500 text-xs truncate max-w-32" title={u.address}>{u.address}</div>
                         </td>
                         <td className="p-4 flex justify-end gap-2">
                           <Button 
                             size="sm" 
                             variant="danger" 
                             onClick={() => handleDeleteUserClick(u)} 
                             disabled={u.role === 'ADMIN'}
                           >
                             Delete User
                           </Button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               )}
              </div>
            </div>
          )}

          {/* USER PROFILE VIEW */}
          {tab === 'user-profile' && selectedUser && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-800">User Profile</h2>
                <Button variant="secondary" onClick={handleBackToUsers}>Back to Users</Button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Username</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedUser.username}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Email</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedUser.email}</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Full Name</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedUser.fullName}</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Address</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedUser.address}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Phone Number</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedUser.phoneNumber}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Status</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border capitalize">{selectedUser.status}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCT DETAILS VIEW */}
          {tab === 'product-details' && selectedProduct && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-800">Product Details</h2>
                <Button variant="secondary" onClick={handleBackToProducts}>Back to Products</Button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                <div className="space-y-6">
                  <div className="flex items-start gap-6">
                    <img 
                      src={selectedProduct.imageUrl || selectedProduct.image} 
                      className="w-32 h-32 object-cover rounded-lg bg-zinc-100 flex-shrink-0"
                      alt={selectedProduct.name}
                    />
                    <div className="flex-1 space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Product Name</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedProduct.name}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-2">Price</label>
                          <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border font-semibold">{formatPrice(selectedProduct.price)}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-2">Stock Quantity</label>
                          <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedProduct.stockQuantity}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-2">Category</label>
                          <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedProduct.category}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-2">Status</label>
                          <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border capitalize">{selectedProduct.status}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">Description</label>
                    <p className="text-zinc-900 bg-zinc-50 px-4 py-3 rounded border min-h-[100px] whitespace-pre-wrap">{selectedProduct.description}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">Image URL</label>
                    <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border break-all">{selectedProduct.imageUrl || selectedProduct.image}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CONTACT MESSAGE DETAILS VIEW */}
          {tab === 'contact-message-details' && selectedContactMessage && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-800">Contact Message Details</h2>
                <Button variant="secondary" onClick={handleBackToContactMessages}>Back to Messages</Button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Contact ID</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border font-mono">#{selectedContactMessage.contactId}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Status</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border capitalize">
                        <Badge variant={selectedContactMessage.status === 'UNREAD' ? 'warning' : 'success'}>
                          {selectedContactMessage.status}
                        </Badge>
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Name</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedContactMessage.name}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Email</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedContactMessage.email}</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Subject</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedContactMessage.subject}</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Message</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-3 rounded border min-h-[120px] whitespace-pre-wrap">{selectedContactMessage.message}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Date Received</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{new Date(selectedContactMessage.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button onClick={() => setTab('contact-reply')}>Reply</Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CONTACT REPLY PAGE */}
          {tab === 'contact-reply' && selectedContactMessage && (
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-800">Reply to Contact Message</h2>
                <Button variant="secondary" onClick={handleBackToContactMessages}>Back to Messages</Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Original Message */}
                <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                  <h3 className="text-lg font-semibold text-zinc-800 mb-4">Original Message</h3>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Contact ID</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border font-mono">#{selectedContactMessage.contactId}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Status</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border capitalize">
                          <Badge variant={selectedContactMessage.status === 'UNREAD' ? 'warning' : 'success'}>
                            {selectedContactMessage.status}
                          </Badge>
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Name</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedContactMessage.name}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Email</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedContactMessage.email}</p>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Subject</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{selectedContactMessage.subject}</p>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Message</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-3 rounded border min-h-[120px] whitespace-pre-wrap">{selectedContactMessage.message}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-2">Date Received</label>
                        <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{new Date(selectedContactMessage.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reply Form */}
                <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                  <h3 className="text-lg font-semibold text-zinc-800 mb-4">Compose Reply</h3>

                  <form onSubmit={handleSendReply} className="space-y-4">
                    {/* Email Header Info */}
                    <div className="bg-zinc-50 p-4 rounded-lg space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium text-zinc-600">From:</span>
                        <span className="text-zinc-900">Admin</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium text-zinc-600">To:</span>
                        <span className="text-zinc-900">{selectedContactMessage.email}</span>
                      </div>
                    </div>

                    <Input
                      label="Subject"
                      value={replyForm.subject}
                      onChange={e => setReplyForm({...replyForm, subject: e.target.value})}
                      placeholder="Re: Your inquiry about..."
                      required
                    />

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1">Message Content</label>
                      <textarea
                        className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white h-64 resize-none"
                        value={replyForm.content}
                        onChange={e => setReplyForm({...replyForm, content: e.target.value})}
                        placeholder="Dear customer,

Thank you for contacting us. We're happy to help with your inquiry...

Best regards,
Admin Team"
                        required
                      />
                    </div>

                    <Input
                      label="Additional Links (optional)"
                      value={replyForm.links}
                      onChange={e => setReplyForm({...replyForm, links: e.target.value})}
                      placeholder="https://example.com, https://another-link.com"
                    />

                    <div className="flex gap-4 pt-4">
                      <Button type="submit" className="flex-1">Send Reply</Button>
                      <Button variant="secondary" onClick={handleBackToContactMessages}>Cancel</Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ADD USER FORM */}
          {tab === 'add-user' && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-800">Add New User</h2>
                <Button variant="secondary" onClick={() => setTab('users')}>Back to Users</Button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Email" 
                      type="email"
                      value={userForm.email} 
                      onChange={e => setUserForm({...userForm, email: e.target.value})} 
                      required 
                    />
                    <Input 
                      label="Username" 
                      value={userForm.username} 
                      onChange={e => setUserForm({...userForm, username: e.target.value})} 
                      required 
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Password" 
                      type="password"
                      value={userForm.password} 
                      onChange={e => setUserForm({...userForm, password: e.target.value})} 
                      required 
                    />
                    <Input 
                      label="Full Name" 
                      value={userForm.fullName} 
                      onChange={e => setUserForm({...userForm, fullName: e.target.value})} 
                      required 
                    />
                  </div>

                  <Input 
                    label="Phone Number" 
                    type="tel"
                    value={userForm.phoneNumber} 
                    onChange={e => setUserForm({...userForm, phoneNumber: e.target.value})} 
                    required 
                  />

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Address</label>
                    <textarea 
                      className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white h-24 resize-none"
                      value={userForm.address}
                      onChange={e => setUserForm({...userForm, address: e.target.value})}
                      required
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button type="submit" className="flex-1">Create User</Button>
                    <Button variant="secondary" onClick={() => { setUserForm(initialUserForm); setTab('users'); }}>Cancel</Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* CONTACT MESSAGES TABLE */}
          {tab === 'contact-messages' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-zinc-800">Contact Messages</h3>
                <div className="flex gap-4">
                  <select 
                    className="px-4 py-2 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                    value={contactStatusFilter}
                    onChange={e => setContactStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="UNREAD">Unread</option>
                    <option value="READ">Read</option>
                  </select>
                  <input 
                    type="date" 
                    className="px-4 py-2 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white"
                    value={contactDateFilter}
                    onChange={e => setContactDateFilter(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
               {loadingContactMessages ? (
                 <div className="text-center py-8">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 mx-auto mb-4"></div>
                   <p className="text-zinc-500">Loading contact messages...</p>
                 </div>
               ) : filteredContactMessages.length === 0 ? (
                 <p className="text-zinc-500">No contact messages found.</p>
               ) : (
                 <table className="w-full text-left">
                   <thead>
                     <tr className="border-b border-zinc-100 text-xs text-zinc-500 uppercase">
                       <th className="p-4">Contact ID</th>
                       <th className="p-4">Name</th>
                       <th className="p-4">Email</th>
                       <th className="p-4">Subject</th>
                       <th className="p-4">Status</th>
                       <th className="p-4">Date</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-50 text-sm">
                     {filteredContactMessages.map(message => (
                       <tr key={message.contactId} className="hover:bg-zinc-50 transition-colors cursor-pointer" onClick={() => handleContactMessageClick(message)}>
                         <td className="p-4 font-mono text-blue-600">#{message.contactId}</td>
                         <td className="p-4 font-medium">{message.name}</td>
                         <td className="p-4 text-zinc-600">{message.email}</td>
                         <td className="p-4 max-w-32 truncate" title={message.subject}>{message.subject}</td>
                         <td className="p-4"><Badge variant={message.status === 'UNREAD' ? 'warning' : 'success'}>{message.status}</Badge></td>
                         <td className="p-4 text-zinc-500">{new Date(message.createdAt).toLocaleDateString()}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               )}
              </div>
            </div>
          )}

          {/* NEWS FORM */}
          {tab === 'news' && (
            <div className="max-w-2xl mx-auto">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-zinc-800">Send News to Subscribers</h3>
                <p className="text-sm text-zinc-600 mt-1">Compose and send news updates to all newsletter subscribers.</p>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-zinc-200 p-6">
                <form onSubmit={handleSendNews} className="space-y-4">
                  {/* Email Header Info */}
                  <div className="bg-zinc-50 p-4 rounded-lg space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-zinc-600">From:</span>
                      <span className="text-zinc-900">Admin</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-zinc-600">To:</span>
                      <span className="text-zinc-900">Subscribers</span>
                    </div>
                  </div>

                  <Input
                    label="Subject"
                    value={newsForm.subject}
                    onChange={e => setNewsForm({...newsForm, subject: e.target.value})}
                    placeholder="Exciting News: New Product Launch!"
                    required
                  />

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">News Content</label>
                    <textarea
                      className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 bg-white h-64 resize-none"
                      value={newsForm.content}
                      onChange={e => setNewsForm({...newsForm, content: e.target.value})}
                      placeholder="Dear valued subscribers,

We're excited to announce our latest updates and offerings...

Best regards,
The E-commerce Team"
                      required
                    />
                  </div>

                  <Input
                    label="Additional Links (optional)"
                    value={newsForm.links}
                    onChange={e => setNewsForm({...newsForm, links: e.target.value})}
                    placeholder="https://example.com, https://another-link.com"
                  />

                  <div className="flex gap-4 pt-4">
                    <Button type="submit" className="flex-1">Send News</Button>
                    <Button variant="secondary" onClick={() => setNewsForm({ subject: '', content: '', links: '' })}>Clear</Button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* PAYMENT DETAILS MODAL */}
      {showPaymentModal && paymentDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-zinc-800">Payment Details</h3>
                <button onClick={() => setShowPaymentModal(false)} className="text-zinc-400 hover:text-zinc-600 text-xl">×</button>
              </div>
              <div className="space-y-4">
                <div className="bg-zinc-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-zinc-600 mb-2">Order Information</h4>
                  <p className="text-zinc-800 font-mono">Order ID: #{selectedOrder}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Payment Method</label>
                    <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border">{paymentDetails.paymentMethod}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Amount</label>
                    <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border font-semibold">{formatPrice(paymentDetails.amount)}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name</label>
                  <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border">{paymentDetails.fullName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Address</label>
                  <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border">{paymentDetails.address}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">City</label>
                    <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border">{paymentDetails.city}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Province</label>
                    <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border">{paymentDetails.province}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Zip Code</label>
                  <p className="text-zinc-900 bg-zinc-50 px-3 py-2 rounded border">{paymentDetails.zipCode}</p>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <Button onClick={() => setShowPaymentModal(false)} variant="secondary">Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && productToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900">Delete Product</h3>
                <p className="text-sm text-gray-500">This action cannot be undone.</p>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  Are you sure you want to delete <span className="font-medium">"{productToDelete.name}"</span>? 
                  This will permanently remove the product from your catalog.
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleCancelDelete}
                  className="px-4 py-2 border border-gray-300"
                >
                  Cancel
                </Button>
                <Button 
                  variant="danger" 
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete Product
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE USER CONFIRMATION MODAL */}
      {showDeleteUserModal && userToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900">Delete User</h3>
                <p className="text-sm text-gray-500">This action cannot be undone.</p>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  Are you sure you want to delete the user <span className="font-medium">"{userToDelete.username}"</span>? 
                  This will permanently remove the user account.
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleCancelDeleteUser}
                  className="px-4 py-2 border border-gray-300"
                >
                  Cancel
                </Button>
                <Button 
                  variant="danger" 
                  onClick={handleConfirmDeleteUser}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete User
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
