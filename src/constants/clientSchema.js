// Schema definitions for Dynamic Client Details Management System
// Contains default sections and complete default fields as requested by the user

export const FIELD_TYPES = [
  { id: 'text', label: 'Short Text', description: 'Single line text input' },
  { id: 'textarea', label: 'Long Text', description: 'Multi-line notes and descriptions' },
  { id: 'number', label: 'Number', description: 'Numeric values, counts and meters' },
  { id: 'currency', label: 'Currency (INR)', description: 'Financial amounts and rates' },
  { id: 'date', label: 'Date', description: 'Calendar date picker' },
  { id: 'time', label: 'Time', description: 'Time picker' },
  { id: 'email', label: 'Email Address', description: 'Validated email input' },
  { id: 'tel', label: 'Phone Number', description: 'Contact phone with direct call' },
  { id: 'select', label: 'Dropdown Select', description: 'Single selection from options list' },
  { id: 'multiselect', label: 'Multi-Select', description: 'Select multiple tag options' },
  { id: 'checkbox', label: 'Checkbox', description: 'Yes / No agreement checkbox' },
  { id: 'toggle', label: 'Toggle Switch', description: 'Active / Inactive toggle switch' },
  { id: 'file', label: 'File / Attachment', description: 'Upload documents, PDFs, or files' },
  { id: 'image', label: 'Image Upload', description: 'Upload photos, plant images or logos' },
  { id: 'url', label: 'URL / Website', description: 'Clickable web address link' },
  { id: 'address', label: 'Address / Location', description: 'Multi-line site and street address' }
];

export const DEFAULT_SECTIONS = [
  {
    id: 'sec_business',
    title: 'Business & Company Details',
    description: 'Corporate profile, GSTIN, and business classification',
    icon: 'Building2',
    order: 1,
    collapsible: true
  },
  {
    id: 'sec_contact',
    title: 'Contact & Location Details',
    description: 'Key contacts, phone numbers, email and delivery sites',
    icon: 'MapPin',
    order: 2,
    collapsible: true
  },
  {
    id: 'sec_project',
    title: 'Project & Service Requirements',
    description: 'Project scopes, water specifications, timelines and requirements',
    icon: 'Briefcase',
    order: 3,
    collapsible: true
  },
  {
    id: 'sec_billing',
    title: 'Payments, Rates & Billing',
    description: 'Contracted rates, advance payments, balance and status',
    icon: 'CreditCard',
    order: 4,
    collapsible: true
  },
  {
    id: 'sec_status',
    title: 'Client Status & Classification',
    description: 'Account priority, relationship status and tags',
    icon: 'CheckCircle2',
    order: 5,
    collapsible: true
  },
  {
    id: 'sec_notes_docs',
    title: 'Notes, Attachments & Reminders',
    description: 'Follow-ups, internal notes, documents and image uploads',
    icon: 'FileText',
    order: 6,
    collapsible: true
  }
];

export const DEFAULT_FIELDS = [
  // 1. Business Details
  {
    id: 'name',
    label: 'Client / Company Name',
    type: 'text',
    sectionId: 'sec_business',
    placeholder: 'e.g. Lakshmi Weaving & Textiles Ltd',
    required: true,
    order: 1,
    system: true,
    helpText: 'Primary identifier for client account and invoices'
  },
  {
    id: 'businessType',
    label: 'Business / Industry Type',
    type: 'select',
    sectionId: 'sec_business',
    options: [
      'Industrial & Manufacturing',
      'Textile Spinning & Dyeing',
      'Foundry & Heavy Engineering',
      'IT Tech Park / Corporate',
      'Hospitality & Hotel',
      'Healthcare & Hospital',
      'Food & Beverage Processing',
      'Commercial Complex',
      'Residential Community',
      'Infrastructure & Construction',
      'Other'
    ],
    defaultValue: 'Industrial & Manufacturing',
    required: false,
    order: 2,
    system: false
  },
  {
    id: 'gstNumber',
    label: 'GST Number',
    type: 'text',
    sectionId: 'sec_business',
    placeholder: 'e.g. 33BHYPB1144G1ZJ',
    required: false,
    order: 3,
    system: false
  },
  {
    id: 'website',
    label: 'Company Website',
    type: 'url',
    sectionId: 'sec_business',
    placeholder: 'https://example.com',
    required: false,
    order: 4,
    system: false
  },

  // 2. Contact Details
  {
    id: 'contactPerson',
    label: 'Contact Person Name',
    type: 'text',
    sectionId: 'sec_contact',
    placeholder: 'e.g. M. Senthil Nathan (General Manager)',
    required: false,
    order: 1,
    system: false
  },
  {
    id: 'phone',
    label: 'Phone Number',
    type: 'tel',
    sectionId: 'sec_contact',
    placeholder: '+91 98422 10928',
    required: true,
    order: 2,
    system: true
  },
  {
    id: 'email',
    label: 'Email Address',
    type: 'email',
    sectionId: 'sec_contact',
    placeholder: 'procurement@company.com',
    required: false,
    order: 3,
    system: false
  },
  {
    id: 'address',
    label: 'Delivery Site / Location Address',
    type: 'address',
    sectionId: 'sec_contact',
    placeholder: 'Plot / Door No, Street, Landmark, Sulur, Coimbatore - 641402',
    required: false,
    order: 4,
    system: false
  },
  {
    id: 'unit',
    label: 'Delivery Unit / Plant Designation',
    type: 'text',
    sectionId: 'sec_contact',
    placeholder: 'e.g. Unit 1 (Weaving Division), Plant B Sump',
    required: false,
    order: 5,
    system: false
  },

  // 3. Project Details
  {
    id: 'projectName',
    label: 'Project Name / Contract Title',
    type: 'text',
    sectionId: 'sec_project',
    placeholder: 'e.g. Annual Bulk RO Water Supply Contract',
    required: false,
    order: 1,
    system: false
  },
  {
    id: 'projectDescription',
    label: 'Project Scope & Requirements',
    type: 'textarea',
    sectionId: 'sec_project',
    placeholder: 'Detailed delivery requirements, intake points, pipe connections and quality standards...',
    required: false,
    order: 2,
    system: false
  },
  {
    id: 'waterCategory',
    label: 'Water Product / Grade',
    type: 'select',
    sectionId: 'sec_project',
    options: [
      'RO Purified Drinking Water',
      'Treated Commercial Soft Water',
      'Industrial Process Water',
      'Raw Borewell Bulk Water',
      'Construction Grade Water',
      'High-Purity Demineralized (DM) Water'
    ],
    defaultValue: 'Treated Commercial Soft Water',
    required: false,
    order: 3,
    system: false
  },
  {
    id: 'defaultTankerSize',
    label: 'Default Tanker Capacity (Liters)',
    type: 'select',
    sectionId: 'sec_project',
    options: ['6000', '12000', '18000', '24000', '30000'],
    defaultValue: '12000',
    required: false,
    order: 4,
    system: false
  },
  {
    id: 'projectStartDate',
    label: 'Project Start Date',
    type: 'date',
    sectionId: 'sec_project',
    required: false,
    order: 5,
    system: false
  },
  {
    id: 'projectDeadline',
    label: 'Project Contract Deadline',
    type: 'date',
    sectionId: 'sec_project',
    required: false,
    order: 6,
    system: false
  },

  // 4. Payments, Rates & Billing
  {
    id: 'defaultRate',
    label: 'Contracted Rate per Liter (INR)',
    type: 'currency',
    sectionId: 'sec_billing',
    placeholder: '0.22',
    defaultValue: 0.22,
    required: false,
    order: 1,
    system: false
  },
  {
    id: 'defaultPo',
    label: 'Standing Purchase Order (PO #)',
    type: 'text',
    sectionId: 'sec_billing',
    placeholder: 'e.g. PO-2026-LW-849',
    required: false,
    order: 2,
    system: false
  },
  {
    id: 'totalAmount',
    label: 'Contract Total Amount (INR)',
    type: 'currency',
    sectionId: 'sec_billing',
    placeholder: '50000',
    defaultValue: 0,
    required: false,
    order: 3,
    system: false
  },
  {
    id: 'advancePayment',
    label: 'Advance Payment Received (INR)',
    type: 'currency',
    sectionId: 'sec_billing',
    placeholder: '15000',
    defaultValue: 0,
    required: false,
    order: 4,
    system: false
  },
  {
    id: 'balance',
    label: 'Outstanding Balance (INR)',
    type: 'currency',
    sectionId: 'sec_billing',
    placeholder: '35000',
    defaultValue: 0,
    required: false,
    order: 5,
    system: false
  },
  {
    id: 'paymentStatus',
    label: 'Payment Status',
    type: 'select',
    sectionId: 'sec_billing',
    options: ['Fully Cleared', 'Partially Paid', 'Pending Payment', 'Overdue', 'Credit Client'],
    defaultValue: 'Partially Paid',
    required: false,
    order: 6,
    system: false
  },

  // 5. Client Status & Classification
  {
    id: 'clientStatus',
    label: 'Client Account Status',
    type: 'select',
    sectionId: 'sec_status',
    options: ['Active Client', 'Lead / Inquiry', 'On Hold', 'Inactive'],
    defaultValue: 'Active Client',
    required: false,
    order: 1,
    system: false
  },
  {
    id: 'priority',
    label: 'Account Priority',
    type: 'select',
    sectionId: 'sec_status',
    options: ['VIP Account', 'High Priority', 'Normal Priority', 'Low Priority'],
    defaultValue: 'Normal Priority',
    required: false,
    order: 2,
    system: false
  },
  {
    id: 'taxExempt',
    label: 'Tax Exempt Client',
    type: 'checkbox',
    sectionId: 'sec_status',
    defaultValue: false,
    required: false,
    order: 3,
    system: false
  },

  // 6. Notes, Attachments & Reminders
  {
    id: 'notes',
    label: 'Operational Notes & Site Instructions',
    type: 'textarea',
    sectionId: 'sec_notes_docs',
    placeholder: 'Sump access timings, gate entry protocols, security badges...',
    required: false,
    order: 1,
    system: false
  },
  {
    id: 'followUpDate',
    label: 'Next Follow-up Date',
    type: 'date',
    sectionId: 'sec_notes_docs',
    required: false,
    order: 2,
    system: false
  },
  {
    id: 'reminderTime',
    label: 'Reminder Time',
    type: 'time',
    sectionId: 'sec_notes_docs',
    required: false,
    order: 3,
    system: false
  },
  {
    id: 'attachments',
    label: 'Documents, Contracts, Images & Attachments',
    type: 'file',
    sectionId: 'sec_notes_docs',
    required: false,
    order: 4,
    system: false
  }
];
