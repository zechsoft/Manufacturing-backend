import Customer from '../models/customer.model.js';
import Part from '../models/part.model.js';

// Validation functions
const validatePhone = (phone) => /^(\+\d{1,3}[- ]?)?\d{10}$/.test(phone);
const validateGST = (gst) => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst);
const validatePAN = (pan) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);
const validateTAN = (tan) => /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/.test(tan);
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validateIFSC = (ifsc) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc); // Simple IFSC validation

// Create new customer with built-in validation
export const createCustomer = async (req, res) => {
  try {
    const {
      companyName,
      phone,
      email,
      address,
      GST,
      PAN,
      TAN,
      commercialEmail,
      creditTerms = 'Net 30',
      creditDays = 30,
      partNumbers = [],
      vendorType,
      vendorCode,
      accountHolderName,
      bankName,
      accountNumber,
      ifscCode,
      branch
    } = req.body;

    // Validation checks
    const errors = [];

    if (!companyName) errors.push({ field: 'companyName', message: 'Company name is required' });
    if (!phone) errors.push({ field: 'phone', message: 'Phone is required' });
    else if (!validatePhone(phone)) errors.push({ field: 'phone', message: 'Invalid phone format' });

    if (!email) errors.push({ field: 'email', message: 'Email is required' });
    else if (!validateEmail(email)) errors.push({ field: 'email', message: 'Invalid email format' });

    if (!address) errors.push({ field: 'address', message: 'Address is required' });
    else if (address.length < 10) errors.push({ field: 'address', message: 'Address must be at least 10 characters' });

    if (!GST) errors.push({ field: 'GST', message: 'GST is required' });
    else if (!validateGST(GST)) errors.push({ field: 'GST', message: 'Invalid GST format' });

    if (!PAN) errors.push({ field: 'PAN', message: 'PAN is required' });
    else if (!validatePAN(PAN)) errors.push({ field: 'PAN', message: 'Invalid PAN format' });

    if (!TAN) errors.push({ field: 'TAN', message: 'TAN is required' });
    else if (!validateTAN(TAN)) errors.push({ field: 'TAN', message: 'Invalid TAN format' });

    if (!commercialEmail) errors.push({ field: 'commercialEmail', message: 'Commercial email is required' });
    else if (!validateEmail(commercialEmail)) errors.push({ field: 'commercialEmail', message: 'Invalid commercial email format' });

    // Validate creditDays range
    if (creditDays && (isNaN(creditDays) || creditDays < 0 || creditDays > 90)) {
      errors.push({ field: 'creditDays', message: 'Credit days must be between 0–90' });
    }

    // ✅ New vendorType and vendorCode validation
    if (!vendorType) errors.push({ field: 'vendorType', message: 'Vendor type is required' });
    if (!vendorCode && vendorCode !== 0) errors.push({ field: 'vendorCode', message: 'Vendor code is required' });
    else if (isNaN(vendorCode) || vendorCode <= 0) errors.push({ field: 'vendorCode', message: 'Vendor code must be a positive integer' });

    // ✅ Bank details validation
    if (accountHolderName && accountHolderName.trim() === '') errors.push({ field: 'accountHolderName', message: 'Account holder name cannot be empty' });
    if (bankName && bankName.trim() === '') errors.push({ field: 'bankName', message: 'Bank name cannot be empty' });
    if (accountNumber && accountNumber.trim() === '') errors.push({ field: 'accountNumber', message: 'Account number cannot be empty' });
    if (ifscCode && !validateIFSC(ifscCode)) errors.push({ field: 'ifscCode', message: 'Invalid IFSC code format' });
    if (branch && branch.trim() === '') errors.push({ field: 'branch', message: 'Branch cannot be empty' });


    // Return validation errors if any
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Create customer if validation passes
    const customer = new Customer({
      companyName,
      phone,
      email,
      address,
      GST,
      PAN,
      TAN,
      commercialEmail,
      creditTerms,
      creditDays,
      partNumbers,
      vendorType,
      vendorCode,
      accountHolderName,
      bankName,
      accountNumber,
      ifscCode,
      branch
    });

    await customer.save();

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer
    });
  } catch (error) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate key error',
        error: error.message
      });
    }

    res.status(400).json({
      success: false,
      message: 'Failed to create customer',
      error: error.message
    });
  }
};

// Update customer with built-in validation
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const errors = [];

    // Validate individual fields if present
    if (updates.phone && !validatePhone(updates.phone)) {
      errors.push({ field: 'phone', message: 'Invalid phone format' });
    }

    if (updates.email && !validateEmail(updates.email)) {
      errors.push({ field: 'email', message: 'Invalid email format' });
    }

    if (updates.address && updates.address.length < 10) {
      errors.push({ field: 'address', message: 'Address must be at least 10 characters' });
    }

    if (updates.GST && !validateGST(updates.GST)) {
      errors.push({ field: 'GST', message: 'Invalid GST format' });
    }

    if (updates.PAN && !validatePAN(updates.PAN)) {
      errors.push({ field: 'PAN', message: 'Invalid PAN format' });
    }

    if (updates.TAN && !validateTAN(updates.TAN)) {
      errors.push({ field: 'TAN', message: 'Invalid TAN format' });
    }

    if (updates.commercialEmail && !validateEmail(updates.commercialEmail)) {
      errors.push({ field: 'commercialEmail', message: 'Invalid commercial email format' });
    }

    if (updates.creditDays && (isNaN(updates.creditDays) || updates.creditDays < 0 || updates.creditDays > 90)) {
      errors.push({ field: 'creditDays', message: 'Credit days must be between 0–90' });
    }

    // ✅ Validate new vendorType and vendorCode if provided
    if (updates.vendorType && typeof updates.vendorType !== 'string') {
      errors.push({ field: 'vendorType', message: 'Vendor type must be a string' });
    }

    if (updates.vendorCode && (isNaN(updates.vendorCode) || updates.vendorCode <= 0)) {
      errors.push({ field: 'vendorCode', message: 'Vendor code must be a positive integer' });
    }

     // ✅ Validate bank details if provided
    if (updates.accountHolderName && updates.accountHolderName.trim() === '') errors.push({ field: 'accountHolderName', message: 'Account holder name cannot be empty' });
    if (updates.bankName && updates.bankName.trim() === '') errors.push({ field: 'bankName', message: 'Bank name cannot be empty' });
    if (updates.accountNumber && updates.accountNumber.trim() === '') errors.push({ field: 'accountNumber', message: 'Account number cannot be empty' });
    if (updates.ifscCode && !validateIFSC(updates.ifscCode)) errors.push({ field: 'ifscCode', message: 'Invalid IFSC code format' });
    if (updates.branch && updates.branch.trim() === '') errors.push({ field: 'branch', message: 'Branch cannot be empty' });

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const customer = await Customer.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: customer
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to update customer',
      error: error.message
    });
  }
};

// Get all customers
export const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().populate('partNumbers', 'partNumber size');

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customers',
      error: error.message
    });
  }
};

// Get single customer by ID
export const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('partNumbers', 'partNumber size description');

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer',
      error: error.message
    });
  }
};

// Assign part to customer
export const assignPartToCustomer = async (req, res) => {
  try {
    const { customerId, partNumber } = req.params;

    const customer = await Customer.findById(customerId);
    const part = await Part.findOne({ partNumber });

    if (!customer || !part) {
      return res.status(404).json({
        success: false,
        message: 'Customer or Part not found'
      });
    }

    // Add part if not already assigned
    if (!customer.partNumbers.includes(part._id)) {
      customer.partNumbers.push(part._id);
      await customer.save();
    }

    res.status(200).json({
      success: true,
      message: 'Part assigned to customer',
      data: customer
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to assign part',
      error: error.message
    });
  }
};

// Delete customer
export const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer',
      error: error.message
    });
  }
};
