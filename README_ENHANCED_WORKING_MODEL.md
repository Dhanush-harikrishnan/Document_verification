# 🔐 Enhanced Document Verification System

A comprehensive Next.js application built on the Internet Computer blockchain featuring document verification, zero-knowledge proofs, and secure certificate sharing with animated UI/UX enhancements.

## 🚀 **Enhanced Working Model Features**

- ✅ **Document Certificate Upload & Verification**
- ✅ **Zero-Knowledge Proof Generation & Sharing**
- ✅ **Internet Identity Authentication**
- ✅ **Enhanced Animated UI with Shared Background System**
- ✅ **Certificate Management & Analytics**
- ✅ **Secure Document Sharing with Password Protection**
- ✅ **Real-time Certificate Status Monitoring**
- ✅ **Bulk Data Upload (Excel/CSV/JSON)**
- ✅ **Multiple Certificate Batch Processing**
- ✅ **Template-based ---

## 🚀 **Enhanced Bulk Upload System**

### **Overview**
Our comprehensive bulk upload system supports multiple file formats and provides advanced validation, progress tracking, and error handling for efficient mass certificate processing.

### **Accessing Bulk Upload**
1. **Login Required**: Authenticate using Internet Identity
2. **Navigation**: Click "📊 Bulk Upload" in the main navigation menu
3. **Interface**: Access drag-drop file upload with real-time validation

### **Template Downloads**
Before uploading, download the appropriate template for your data format:

#### **Excel Template (.xlsx)**
- **Purpose**: Advanced spreadsheet with data validation
- **Features**: Pre-formatted columns, sample data, formula support
- **Best For**: Complex data with calculations or organizational structure

#### **CSV Template (.csv)**
- **Purpose**: Simple comma-separated format
- **Features**: Universal compatibility, easy editing
- **Best For**: Simple data imports, programmatic generation

#### **JSON Template (.json)**
- **Purpose**: Structured data format
- **Features**: Data type preservation, nested objects support
- **Best For**: API integrations, programmatic data processing

### **Data Structure Requirements**

#### **Required Fields (Cannot be empty):**
- **name**: Certificate recipient's full name (2-100 characters)
- **email**: Valid email address with domain validation
- **course**: Course or program name (2-100 characters)
- **issueDate**: Certificate issue date (YYYY-MM-DD format)
- **validUntil**: Certificate expiration date (YYYY-MM-DD format)

#### **Optional Fields (Enhance certificate details):**
- **grade**: Grade or score achieved (e.g., "A+", "95%", "Pass")
- **institution**: Name of issuing institution
- **description**: Additional details about the achievement

### **Sample Data Formats**

#### **Excel/CSV Format Example:**
```csv
name,email,course,grade,institution,issueDate,validUntil,description
John Doe,john.doe@example.com,JavaScript Fundamentals,A+,Tech University,2024-01-15,2025-01-15,Completed advanced JavaScript course with excellent performance
Jane Smith,jane.smith@example.com,React Development,A,Code Academy,2024-02-01,2025-02-01,Mastered React.js development and component architecture
Mike Johnson,mike.j@university.edu,Data Science Bootcamp,B+,Data Institute,2024-03-01,2025-03-01,Comprehensive training in machine learning and analytics
```

#### **JSON Format Example:**
```json
[
  {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "course": "JavaScript Fundamentals",
    "grade": "A+",
    "institution": "Tech University",
    "issueDate": "2024-01-15",
    "validUntil": "2025-01-15",
    "description": "Completed advanced JavaScript course with excellent performance"
  },
  {
    "name": "Jane Smith",
    "email": "jane.smith@example.com",
    "course": "React Development",
    "grade": "A",
    "institution": "Code Academy",
    "issueDate": "2024-02-01",
    "validUntil": "2025-02-01",
    "description": "Mastered React.js development and component architecture"
  }
]
```

### **Upload Process Workflow**

#### **1. File Selection Methods**
- **Drag & Drop**: Simply drag files onto the upload area
- **Click to Browse**: Traditional file picker interface
- **Multiple Files**: Upload several files simultaneously
- **Format Support**: .xlsx, .xls, .csv, .json files accepted

#### **2. Real-Time Validation**
The system performs comprehensive validation on uploaded data:

**Automatic Validation Checks:**
- ✅ **Required Field Verification**: Ensures all mandatory fields are present
- ✅ **Email Format Validation**: RFC-compliant email address checking
- ✅ **Date Format Validation**: Strict YYYY-MM-DD format enforcement
- ✅ **Date Logic Validation**: Valid until date must be after issue date
- ✅ **Data Type Validation**: Appropriate data types for each field
- ✅ **Length Validation**: Character limits for text fields

**Validation Result Categories:**
- 🟢 **Valid Records**: Ready for upload with no issues
- 🔴 **Error Records**: Cannot be uploaded due to critical issues
- 🟡 **Warning Records**: Can be uploaded but may need review

#### **3. Upload Execution**
- **Progress Tracking**: Real-time progress bar with percentage completion
- **Batch Processing**: Efficient processing of multiple certificates
- **Error Handling**: Detailed error logging for failed uploads
- **Success Confirmation**: Individual confirmation for each uploaded certificate

### **Validation Rules & Error Prevention**

#### **Required Field Validation**
```bash
# Common validation errors and solutions:

❌ "Missing required field 'name'"
✅ Solution: Ensure name column exists and is not empty

❌ "Missing required field 'email'"
✅ Solution: Verify email column has valid addresses

❌ "Missing required field 'course'"
✅ Solution: Fill in course/program name for each record
```

#### **Email Format Validation**
```bash
# Email validation examples:

✅ Valid: user@example.com
✅ Valid: student.name@university.edu
✅ Valid: john.doe+certificates@domain.org

❌ Invalid: invalid-email
❌ Invalid: user@
❌ Invalid: @domain.com
```

#### **Date Format Validation**
```bash
# Date format requirements:

✅ Valid: 2024-01-15
✅ Valid: 2024-12-31
✅ Valid: 2025-06-30

❌ Invalid: 01/15/2024
❌ Invalid: 15-Jan-2024
❌ Invalid: 2024/1/15
```

### **Error Handling & Troubleshooting**

#### **File Processing Errors**

**Excel File Issues:**
```bash
# Common Excel problems:
❌ "Cannot read Excel file"
✅ Solution: Ensure file is a valid .xlsx or .xls format
✅ Check: Data should be in the first worksheet
✅ Verify: No merged cells in data rows
```

**CSV File Issues:**
```bash
# Common CSV problems:
❌ "CSV parsing error"
✅ Solution: Ensure proper comma separation
✅ Check: No commas within data fields (use quotes if needed)
✅ Verify: Consistent column count across all rows
```

**JSON File Issues:**
```bash
# Common JSON problems:
❌ "Invalid JSON format"
✅ Solution: Validate JSON structure using online validator
✅ Check: Proper quotes around string values
✅ Verify: Valid array structure for multiple records
```

#### **Data Validation Errors**

**Missing Required Fields:**
```bash
# Error: "Row 5: Missing required field 'email'"
✅ Solution Steps:
1. Open your data file
2. Navigate to row 5
3. Fill in the email field with a valid address
4. Re-upload the file
```

**Invalid Email Addresses:**
```bash
# Error: "Row 3: Invalid email format"
✅ Solution Steps:
1. Check email format in row 3
2. Ensure format: username@domain.extension
3. Common fixes:
   - Add missing @ symbol
   - Complete domain name
   - Remove extra spaces
```

**Date Format Errors:**
```bash
# Error: "Row 7: Invalid issue date format"
✅ Solution Steps:
1. Locate the date in row 7
2. Convert to YYYY-MM-DD format
3. Examples:
   - Change "01/15/2024" to "2024-01-15"
   - Change "15-Jan-2024" to "2024-01-15"
```

### **Performance Guidelines**

#### **File Size Recommendations**
```bash
# Optimal file sizes for best performance:

📊 Small Batches (1-100 certificates):
   - File size: < 1MB
   - Processing time: 1-2 minutes
   - Recommended for: Testing, small organizations

📊 Medium Batches (100-1,000 certificates):
   - File size: 1-10MB
   - Processing time: 2-10 minutes
   - Recommended for: Medium organizations, course completions

📊 Large Batches (1,000+ certificates):
   - File size: 10MB+
   - Processing time: 10+ minutes
   - Recommended for: Universities, large corporations
```

#### **Network & System Considerations**
```bash
# Best practices for smooth uploads:

✅ Stable Internet Connection:
   - Use wired connection for large uploads
   - Ensure consistent bandwidth during upload
   - Avoid using VPN for large batches

✅ Browser Optimization:
   - Use Chrome or Firefox for best compatibility
   - Close unnecessary tabs during upload
   - Disable browser extensions that might interfere
```

### **Integration Features**

#### **Blockchain Integration**
- **Individual Processing**: Each certificate is separately recorded on-chain
- **Transaction Integrity**: Failed uploads don't affect successful ones
- **Immutable Records**: All certificates become tamper-proof
- **Verification Ready**: Immediate availability for verification

#### **Certificate Management Integration**
- **Automatic Listing**: Bulk certificates appear in main certificate list
- **Individual Access**: Each certificate manageable separately
- **ZKP Compatibility**: Full zero-knowledge proof support
- **Metadata Preservation**: All uploaded metadata maintained

### **Advanced Usage**

#### **Template Customization**
```bash
# Customize templates for specific needs:

1. Download base template
2. Add custom columns (optional fields)
3. Include organizational data
4. Maintain required field structure
5. Save and use for consistent uploads
```

#### **Batch Processing Strategy**
```bash
# For large datasets:

1. Split large files into smaller batches
2. Upload during off-peak hours
3. Monitor progress for each batch
4. Keep backup of original data
5. Verify successful uploads before deleting source files
```

### **Security & Privacy**

#### **Data Protection**
- **Local Processing**: File validation occurs client-side
- **Secure Transmission**: Encrypted HTTPS for all uploads
- **No File Storage**: Original files are not stored on blockchain
- **Principal Authentication**: All uploads require authenticated session

#### **Privacy Features**
- **Individual Privacy**: Each certificate maintains separate privacy controls
- **ZKP Support**: Zero-knowledge verification available for all certificates
- **Access Control**: Only authenticated principals can upload
- **Audit Trail**: Complete transaction history for all uploads

### **API Integration (Advanced)**

For developers wanting programmatic access:

```javascript
// Example: Programmatic bulk upload
import certificateService from './ui/service/certificate-service.js';

async function bulkUploadCertificates(certificateArray) {
  const results = { successful: [], failed: [] };
  
  for (const cert of certificateArray) {
    try {
      await certificateService.createCertificate(cert);
      results.successful.push(cert);
    } catch (error) {
      results.failed.push({ cert, error: error.message });
    }
  }
  
  return results;
}

// Usage example
const certificates = [
  {
    recipientName: "John Doe",
    recipientEmail: "john@example.com",
    courseName: "JavaScript Fundamentals",
    issueDate: "2024-01-15",
    validUntil: "2025-01-15"
  }
  // ... more certificates
];

bulkUploadCertificates(certificates)
  .then(results => {
    console.log(`Successfully uploaded: ${results.successful.length}`);
    console.log(`Failed uploads: ${results.failed.length}`);
  });
```

---

## 🔧 **System Troubleshooting**a Entry**
- ✅ **Drag & Drop File Interface**

## 🎯 **Live Demo**

**Frontend Application**: Available locally at `http://localhost:3000`
**Backend Canisters**: Running on Internet Computer local replica

![Demo Screenshot](/public/demo-screenshot.png)

---

## 📋 **Prerequisites**

Before running this enhanced working model, ensure you have the following installed:

### Required Software
- **Node.js 18.0+**: https://nodejs.org/en/download/
- **DFX CLI 0.25.0+**: Internet Computer development framework
- **Git**: Version control system
- **Visual Studio Code**: Recommended code editor
- **Motoko VSCode Extension**: For smart contract development

### Installation Commands

```bash
# Install DFX (Internet Computer CLI)
sh -ci "$(curl -fsSL https://internetcomputer.org/install.sh)"

# Verify installation
dfx --version
node --version
npm --version
```

---

## 🛠️ **Step-by-Step Setup & Run Commands**

### **Step 1: Clone the Repository**

```bash
# Clone the enhanced working model
git clone https://github.com/Dhanush-harikrishnan/Document_verification.git
cd Document_verification

# Switch to the enhanced working model branch
git checkout Enhanced-working-Model
```

### **Step 2: Start Internet Computer Local Replica**

```bash
# Start DFX local server in background
dfx start --background

# Verify DFX is running
dfx ping
```

**Expected Output:**
```
Running dfx start for version 0.25.0
Using the default configuration for the local shared network.
Replica API running in the background on 127.0.0.1:4943
```

### **Step 3: Install Dependencies**

```bash
# Install Node.js dependencies
npm install

# Verify installation
npm list --depth=0
```

**Expected Output:**
```
✓ Dependencies installed successfully
✓ Next.js 13.5.11 ready
✓ @dfinity/agent installed
✓ Internet Computer bindings ready
```

### **Step 4: Deploy Backend Canisters**

Deploy each canister individually for better error tracking:

```bash
# Deploy certificate management canister
dfx deploy certificate

# Deploy image storage canister
dfx deploy image

# Deploy zero-knowledge proof canister
dfx deploy zkp_certificate

# Deploy Internet Identity for authentication
dfx deploy internet_identity
```

**Expected Output for Each Canister:**
```
Deployed canisters.
URLs:
  Backend canister via Candid interface:
    certificate: http://127.0.0.1:4943/?canisterId=<canister-id>
    ✓ Certificate canister deployed successfully
```

### **Step 5: Generate Type Declarations**

```bash
# Generate frontend type declarations for all canisters
dfx generate

# Verify declarations are generated
ls -la src/declarations/
```

**Expected Output:**
```
✓ Generated type declarations for:
  - certificate
  - image
  - zkp_certificate
  - internet_identity
```

### **Step 6: Start Frontend Development Server**

```bash
# Start Next.js development server
npm run dev
```

**Expected Output:**
```
> document_verification_system@1.0.0 dev
> next dev

✓ Ready in 2.2s
- Local:        http://localhost:3000
- Network:      http://192.168.1.x:3000
```

### **Step 7: Verify Complete Setup**

Open your browser and navigate to:

- **Main Application**: http://localhost:3000
- **Login Page**: http://localhost:3000/login
- **Debug Page**: http://localhost:3000/debug
- **Verify Page**: http://localhost:3000/verify

**Backend Candid Interfaces** (for testing):
- **Certificate**: http://127.0.0.1:4943/?canisterId=b77ix-eeaaa-aaaaa-qaada-cai&id=<certificate-id>
- **Image**: http://127.0.0.1:4943/?canisterId=b77ix-eeaaa-aaaaa-qaada-cai&id=<image-id>
- **ZKP**: http://127.0.0.1:4943/?canisterId=b77ix-eeaaa-aaaaa-qaada-cai&id=<zkp-id>
- **Internet Identity**: http://be2us-64aaa-aaaaa-qaabq-cai.localhost:4943/

---

## 🔧 **Development Commands**

### **Frontend Development**
```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

### **Backend Development**
```bash
# Deploy specific canister
dfx deploy <canister_name>

# Deploy all canisters
dfx deploy

# Generate type declarations
dfx generate

# Check canister status
dfx canister status <canister_name>

# View canister logs
dfx canister logs <canister_name>
```

### **Testing Commands**
```bash
# Test certificate upload
curl -X POST http://localhost:3000/api/test

# Check DFX status
dfx ping

# Restart DFX with clean state
dfx stop && dfx start --clean --background
```

---

## 🏗️ **Project Architecture**

### **Backend Canisters (Motoko Smart Contracts)**

```
backend/
├── service/
│   ├── Certificate.mo      # Certificate management
│   ├── Image.mo           # Image storage
│   └── EnhancedCertificate.mo
├── ZKPCertificate.mo      # Zero-knowledge proofs
└── helper/
    ├── ImageStoreHelper.mo
    └── Sha256.mo
```

### **Frontend Structure (Next.js)**

```
pages/
├── index.js              # Home page with enhanced UI
├── login.js              # Enhanced login with shared background
├── verify.js             # Certificate verification
└── debug.js              # Development debugging tools

ui/
├── components/           # React components
│   ├── EnhancedLogin.js
│   ├── ZKPShareSection.js
│   └── CertificateSection.js
├── styles/              # CSS modules & shared backgrounds
│   ├── shared-background.css
│   ├── global.css
│   └── *.module.css
├── service/             # API services
│   ├── zkp-certificate-service.js
│   ├── certificate-service.js
│   └── auth-service.js
└── hooks/               # Custom React hooks
    ├── useAuth.js
    └── useEnhancedAuth.js
```

---

## 🎨 **Enhanced UI Features**

### **Shared Background System**
- Animated gradient backgrounds across all pages
- Floating orb animations with CSS transforms
- Particle effects with random movements
- Glass morphism design elements
- Responsive design for all screen sizes

### **Enhanced Authentication**
- Internet Identity integration
- Enhanced login page with feature showcase
- Secure session management
- User-friendly authentication flows

### **ZK Proof Sharing**
- Generate shareable zero-knowledge proofs
- Password-protected sharing options
- Expiration time controls
- Analytics and view tracking

---

## 🔍 **Testing the Enhanced Features**

### **1. Certificate Upload Test**
```bash
# Navigate to main page
open http://localhost:3000

# Steps:
1. Click "🔐 Test Login" to authenticate
2. Upload a certificate document
3. Fill in metadata (student name, institution, etc.)
4. Click "Upload Certificate"
5. Verify success message
```

### **2. ZK Proof Sharing Test**
```bash
# After uploading a certificate:
1. Click "Share Certificate" button
2. Select proof type (ownership/validity/selective)
3. Set expiration time
4. Add password (optional)
5. Generate shareable link
6. Test verification with the link
```

### **3. UI Animation Test**
```bash
# Check shared background system:
1. Navigate between pages (/, /login, /verify, /debug)
2. Verify animated backgrounds are consistent
3. Check responsive design on different screen sizes
4. Test glass morphism effects
```

### **4. Bulk Upload Test**
```bash
# Test Excel/CSV bulk upload:
1. Navigate to http://localhost:3000/bulk-upload
2. Download template: Click "Download Excel Template"
3. Fill template with sample data
4. Upload file using drag & drop or file picker
5. Verify data preview and validation
6. Process bulk upload and monitor progress
7. Check individual certificate creation
```

---

## 📊 **Bulk Data Upload Guide**

### **Overview**
The Enhanced Document Verification System supports multiple data upload methods for processing large batches of certificates efficiently.

### **Supported File Formats**
- ✅ **Excel Files** (.xlsx, .xls)
- ✅ **CSV Files** (.csv)
- ✅ **JSON Files** (.json)
- ✅ **Text Files** (.txt - tab/comma separated)
- ✅ **PDF Certificates** (bulk processing)

### **Access Bulk Upload Interface**
```bash
# Navigate to bulk upload page
open http://localhost:3000/bulk-upload

# Or access via main menu
1. Go to http://localhost:3000
2. Click "📊 Bulk Upload" in navigation
3. Select upload method
```

---

## 📋 **Excel/CSV Bulk Upload Instructions**

### **Step 1: Prepare Your Data File**

#### **Excel Template Format**
Create an Excel file with the following columns:

| studentName | institutionName | courseType | issueDate | grade | registrationNumber | institutionCode | certificateType | documentPath |
|-------------|-----------------|------------|-----------|-------|-------------------|-----------------|----------------|-------------|
| John Doe | MIT | Computer Science | 2024-05-15 | A+ | CS2024001 | MIT001 | Degree | /path/to/cert1.pdf |
| Jane Smith | Stanford | Data Science | 2024-06-20 | A | DS2024002 | STAN001 | Diploma | /path/to/cert2.pdf |
| Bob Wilson | Harvard | Mathematics | 2024-07-10 | B+ | MATH2024003 | HARV001 | Certificate | /path/to/cert3.pdf |

#### **Required Columns**
```excel
Column A: studentName (Text) - Student's full name
Column B: institutionName (Text) - Educational institution
Column C: courseType (Text) - Course/program name
Column D: issueDate (Date) - Format: YYYY-MM-DD
Column E: grade (Text) - Final grade/result
Column F: registrationNumber (Text) - Unique student ID
Column G: institutionCode (Text) - Institution identifier
Column H: certificateType (Text) - Type of certificate
Column I: documentPath (Text) - Path to certificate file
```

#### **Optional Columns**
```excel
Column J: additionalNotes (Text) - Extra information
Column K: expiryDate (Date) - Certificate expiration
Column L: verificationCode (Text) - Institution verification code
Column M: contactEmail (Email) - Student contact
Column N: phoneNumber (Text) - Student phone
```

### **Step 2: Upload Methods**

#### **Method 1: Web Interface Bulk Upload**

```bash
# Navigate to bulk upload page
open http://localhost:3000/bulk-upload

# Steps:
1. Click "📊 Bulk Upload" button
2. Select "Excel/CSV Upload" option
3. Drag & drop your file or click "Choose File"
4. Map columns if auto-detection fails
5. Preview data (first 5 rows shown)
6. Click "Process Bulk Upload"
7. Monitor progress in real-time
```

#### **Method 2: API Endpoint for Bulk Upload**

```bash
# Using curl to upload Excel file
curl -X POST http://localhost:3000/api/bulk-upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@certificates_bulk.xlsx" \
  -F "fileType=excel" \
  -F "validateData=true"

# Using curl to upload CSV file
curl -X POST http://localhost:3000/api/bulk-upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@certificates_bulk.csv" \
  -F "fileType=csv" \
  -F "delimiter=," \
  -F "hasHeader=true"
```

#### **Method 3: JSON API Upload**

```bash
# Upload JSON data directly
curl -X POST http://localhost:3000/api/bulk-upload/json \
  -H "Content-Type: application/json" \
  -d '{
    "certificates": [
      {
        "studentName": "John Doe",
        "institutionName": "MIT",
        "courseType": "Computer Science",
        "issueDate": "2024-05-15",
        "grade": "A+",
        "registrationNumber": "CS2024001",
        "institutionCode": "MIT001",
        "certificateType": "Degree"
      }
    ]
  }'
```

### **Step 3: Validation & Processing**

#### **Data Validation Rules**
```javascript
// Automatic validation checks:
✓ studentName: Required, 2-100 characters
✓ institutionName: Required, 2-200 characters  
✓ courseType: Required, 2-100 characters
✓ issueDate: Required, valid date format
✓ grade: Required, valid grade format
✓ registrationNumber: Required, unique within batch
✓ institutionCode: Required, valid format
✓ certificateType: Required, predefined types
```

#### **Error Handling**
```bash
# View validation errors
curl http://localhost:3000/api/bulk-upload/status/<upload-id>

# Response format:
{
  "uploadId": "bulk_upload_12345",
  "status": "processing",
  "totalRecords": 100,
  "processedRecords": 85,
  "failedRecords": 5,
  "errors": [
    {
      "row": 23,
      "field": "issueDate",
      "error": "Invalid date format",
      "value": "15-05-2024"
    }
  ]
}
```

---

## 🔄 **Batch Processing Features**

### **Real-time Progress Monitoring**

```javascript
// WebSocket connection for live updates
const ws = new WebSocket('ws://localhost:3000/api/bulk-upload/progress');

ws.onmessage = (event) => {
  const progress = JSON.parse(event.data);
  console.log(`Progress: ${progress.percentage}%`);
  console.log(`Processed: ${progress.processed}/${progress.total}`);
};
```

### **Batch Operations**

#### **1. Certificate Generation**
```bash
# Generate certificates for all uploaded records
curl -X POST http://localhost:3000/api/batch/generate-certificates \
  -H "Content-Type: application/json" \
  -d '{
    "uploadId": "bulk_upload_12345",
    "templateId": "standard_template",
    "outputFormat": "pdf"
  }'
```

#### **2. Batch Verification**
```bash
# Verify all certificates in a batch
curl -X POST http://localhost:3000/api/batch/verify \
  -H "Content-Type: application/json" \
  -d '{
    "uploadId": "bulk_upload_12345",
    "verificationLevel": "full"
  }'
```

#### **3. Bulk ZK Proof Generation**
```bash
# Generate ZK proofs for multiple certificates
curl -X POST http://localhost:3000/api/batch/generate-zk-proofs \
  -H "Content-Type: application/json" \
  -d '{
    "certificateIds": ["cert_1", "cert_2", "cert_3"],
    "proofType": "ownership",
    "batchSize": 50
  }'
```

---

## 📁 **File Management & Templates**

### **Download Template Files**

```bash
# Download Excel template
curl -O http://localhost:3000/api/templates/excel/certificate-template.xlsx

# Download CSV template  
curl -O http://localhost:3000/api/templates/csv/certificate-template.csv

# Download JSON schema
curl -O http://localhost:3000/api/templates/json/certificate-schema.json
```

### **Custom Template Creation**

```bash
# Create custom template
curl -X POST http://localhost:3000/api/templates/create \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "university_custom",
    "fields": [
      {"name": "studentName", "type": "text", "required": true},
      {"name": "gpa", "type": "number", "min": 0, "max": 4.0},
      {"name": "honors", "type": "boolean", "default": false}
    ]
  }'
```

### **File Upload Size Limits**

```bash
# Maximum file sizes:
Excel files: 50 MB (≈ 100,000 records)
CSV files: 100 MB (≈ 500,000 records)  
JSON files: 75 MB (≈ 250,000 records)
PDF certificates: 10 MB per file
```

---

## 🎯 **Advanced Bulk Features**

### **1. Scheduled Bulk Processing**

```bash
# Schedule bulk upload for later processing
curl -X POST http://localhost:3000/api/bulk-upload/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "uploadId": "bulk_upload_12345",
    "scheduleTime": "2025-09-06T02:00:00Z",
    "priority": "high",
    "notifications": ["email", "webhook"]
  }'
```

### **2. Duplicate Detection**

```bash
# Enable duplicate detection during upload
curl -X POST http://localhost:3000/api/bulk-upload \
  -F "file=@certificates.xlsx" \
  -F "duplicateCheck=true" \
  -F "duplicateFields=registrationNumber,studentName"
```

### **3. Data Transformation**

```bash
# Apply data transformations during upload
curl -X POST http://localhost:3000/api/bulk-upload \
  -F "file=@certificates.xlsx" \
  -F "transformations=[
    {\"field\": \"studentName\", \"operation\": \"titleCase\"},
    {\"field\": \"issueDate\", \"operation\": \"dateFormat\", \"format\": \"YYYY-MM-DD\"}
  ]"
```

---

## 📊 **Bulk Upload Examples**

### **Example 1: University Degree Certificates**

```excel
StudentName,InstitutionName,CourseType,IssueDate,Grade,RegistrationNumber,InstitutionCode,CertificateType
"John Doe","Massachusetts Institute of Technology","Computer Science","2024-05-15","A+","MIT2024CS001","MIT001","Bachelor's Degree"
"Jane Smith","Stanford University","Data Science","2024-06-20","A","STAN2024DS002","STAN001","Master's Degree"
"Bob Wilson","Harvard University","Mathematics","2024-07-10","B+","HARV2024MATH003","HARV001","Bachelor's Degree"
```

### **Example 2: Professional Certifications**

```json
{
  "certificates": [
    {
      "studentName": "Alice Johnson",
      "institutionName": "AWS",
      "courseType": "Cloud Solutions Architect",
      "issueDate": "2024-08-01",
      "grade": "Certified",
      "registrationNumber": "AWS-CSA-2024-001",
      "institutionCode": "AWS001",
      "certificateType": "Professional Certification",
      "expiryDate": "2027-08-01",
      "verificationCode": "AWS-VERIFY-12345"
    }
  ]
}
```

### **Example 3: Training Completion Certificates**

```bash
# Upload training completion data
curl -X POST http://localhost:3000/api/bulk-upload \
  -F "file=@training_completions.csv" \
  -F "mapping={
    \"employeeName\": \"studentName\",
    \"companyName\": \"institutionName\",
    \"trainingProgram\": \"courseType\",
    \"completionDate\": \"issueDate\",
    \"score\": \"grade\"
  }"
```

---

## 🔧 **Troubleshooting Bulk Uploads**

### **Common Issues & Solutions**

#### **1. File Format Errors**
```bash
# Error: "Unsupported file format"
Solution: Ensure file extension matches content (.xlsx for Excel, .csv for CSV)

# Check file format
file certificates.xlsx
# Output: Microsoft Excel 2007+
```

#### **2. Data Validation Failures**
```bash
# Error: "Invalid date format in row 15"
Solution: Use YYYY-MM-DD format for all dates

# Error: "Duplicate registration number"
Solution: Ensure all registration numbers are unique
```

#### **3. Memory/Performance Issues**
```bash
# For large files (>10MB), use chunked upload:
curl -X POST http://localhost:3000/api/bulk-upload/chunked \
  -F "file=@large_certificates.xlsx" \
  -F "chunkSize=1000"
```

#### **4. Upload Timeout**
```bash
# Increase timeout for large files:
curl -X POST http://localhost:3000/api/bulk-upload \
  --max-time 300 \
  -F "file=@certificates.xlsx"
```

### **Performance Optimization**

```bash
# Enable compression for large uploads:
curl -X POST http://localhost:3000/api/bulk-upload \
  -H "Content-Encoding: gzip" \
  --data-binary @certificates.csv.gz

# Use batch processing for better performance:
curl -X POST http://localhost:3000/api/bulk-upload \
  -F "file=@certificates.xlsx" \
  -F "batchSize=100" \
  -F "parallelProcessing=true"
```

---

## 🐛 **Troubleshooting**

### **Common Issues & Solutions**

#### **DFX Connection Issues**
```bash
# Error: Cannot connect to dfx
dfx stop
dfx start --clean --background
```

#### **Frontend Build Errors**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### **Canister Deployment Failures**
```bash
# Deploy individual canisters for better debugging
dfx deploy certificate
dfx deploy image
dfx deploy zkp_certificate
```

#### **Authentication Issues**
```bash
# Clear browser storage and restart
1. Open browser dev tools
2. Go to Application > Storage
3. Clear all site data
4. Refresh page
```

### **Log Files & Debugging**

```bash
# View DFX logs
tail -f ~/.local/share/dfx/network/local/replica.log

# Check canister status
dfx canister status --all

# View frontend logs
# Open browser dev tools > Console
```

---

## 🚀 **Production Deployment**

### **Build for Production**
```bash
# Build optimized frontend
npm run build

# Deploy to IC mainnet
dfx deploy --network ic

# Verify deployment
dfx canister status --network ic --all
```

### **Environment Variables**
```bash
# Create .env.production
NEXT_PUBLIC_IC_HOST=https://ic0.app
NEXT_PUBLIC_DFX_NETWORK=ic
```

---

## 📊 **Performance Monitoring**

### **Frontend Metrics**
- Page load times
- Bundle size optimization
- Runtime performance
- User interaction tracking

### **Backend Metrics**
- Canister cycle usage
- Memory consumption
- Query/update call performance
- Storage utilization

---

## 🔐 **Security Features**

- **Internet Identity**: Decentralized authentication
- **Zero-Knowledge Proofs**: Privacy-preserving verification
- **Secure Document Storage**: Encrypted file handling
- **Access Control**: User-based permissions
- **Input Validation**: XSS and injection protection

---

## 📞 **Support & Contribution**

### **Getting Help**
- **Issues**: GitHub Issues page
- **Discussions**: GitHub Discussions
- **Documentation**: `/docs` folder

### **Contributing**
```bash
# Fork the repository
git fork https://github.com/Dhanush-harikrishnan/Document_verification

# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git commit -m "Add your feature"

# Push and create pull request
git push origin feature/your-feature-name
```

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🏆 **Credits**

- **Internet Computer Foundation** - Blockchain infrastructure
- **DFINITY** - Development tools and frameworks
- **Next.js Team** - Frontend framework
- **Motoko Language** - Smart contract development

---

**🎉 Happy Coding with the Enhanced Document Verification System!**
