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
