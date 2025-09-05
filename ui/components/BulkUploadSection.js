import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import styles from '../styles/BulkUpload.module.css';
import certificateService from '../service/certificate-service.js';

export const BulkUploadSection = ({ isAuthenticated, identity }) => {
  const [files, setFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [validationResults, setValidationResults] = useState([]);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);

  const requiredFields = ['name', 'email', 'course', 'issueDate', 'validUntil'];
  const optionalFields = ['grade', 'institution', 'description'];

  // Template data for download
  const templateData = [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      course: 'JavaScript Fundamentals',
      grade: 'A+',
      institution: 'Tech University',
      issueDate: '2024-01-15',
      validUntil: '2025-01-15',
      description: 'Completed advanced JavaScript course with excellent performance'
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      course: 'React Development',
      grade: 'A',
      institution: 'Code Academy',
      issueDate: '2024-02-01',
      validUntil: '2025-02-01',
      description: 'Mastered React.js development and component architecture'
    }
  ];

  const validateRecord = (record, index) => {
    const errors = [];
    const warnings = [];

    // Check required fields
    requiredFields.forEach(field => {
      if (!record[field] || record[field].toString().trim() === '') {
        errors.push(`Row ${index + 2}: Missing required field '${field}'`);
      }
    });

    // Validate email format
    if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
      errors.push(`Row ${index + 2}: Invalid email format`);
    }

    // Validate dates
    if (record.issueDate && isNaN(Date.parse(record.issueDate))) {
      errors.push(`Row ${index + 2}: Invalid issue date format`);
    }
    if (record.validUntil && isNaN(Date.parse(record.validUntil))) {
      errors.push(`Row ${index + 2}: Invalid valid until date format`);
    }

    // Check if validUntil is after issueDate
    if (record.issueDate && record.validUntil) {
      const issueDate = new Date(record.issueDate);
      const validUntil = new Date(record.validUntil);
      if (validUntil <= issueDate) {
        warnings.push(`Row ${index + 2}: Valid until date should be after issue date`);
      }
    }

    return { errors, warnings, isValid: errors.length === 0 };
  };

  const processFile = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          let data;
          
          if (file.name.endsWith('.csv')) {
            // Parse CSV
            const text = e.target.result;
            const lines = text.split('\n').filter(line => line.trim());
            const headers = lines[0].split(',').map(h => h.trim());
            
            data = lines.slice(1).map(line => {
              const values = line.split(',').map(v => v.trim());
              const obj = {};
              headers.forEach((header, i) => {
                obj[header] = values[i] || '';
              });
              return obj;
            });
          } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            // Parse Excel
            const workbook = XLSX.read(e.target.result, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            data = XLSX.utils.sheet_to_json(sheet);
          } else if (file.name.endsWith('.json')) {
            // Parse JSON
            data = JSON.parse(e.target.result);
            if (!Array.isArray(data)) {
              data = [data];
            }
          } else {
            reject(new Error('Unsupported file format'));
            return;
          }

          resolve(data);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));

      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        reader.readAsBinaryString(file);
      } else {
        reader.readAsText(file);
      }
    });
  };

  const handleFileSelect = async (selectedFiles) => {
    setFiles(Array.from(selectedFiles));
    setValidationResults([]);
    setResults(null);

    const allData = [];
    const allValidations = [];

    for (const file of selectedFiles) {
      try {
        const data = await processFile(file);
        allData.push(...data);

        // Validate each record
        data.forEach((record, index) => {
          const validation = validateRecord(record, allData.length - data.length + index);
          allValidations.push({
            file: file.name,
            record: index + 1,
            ...validation
          });
        });
      } catch (error) {
        allValidations.push({
          file: file.name,
          record: 0,
          errors: [`Failed to process file: ${error.message}`],
          warnings: [],
          isValid: false
        });
      }
    }

    setValidationResults(allValidations);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = e.dataTransfer.files;
    handleFileSelect(droppedFiles);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleUpload = async () => {
    if (!isAuthenticated) {
      alert('Please login to upload certificates');
      return;
    }

    const validRecords = validationResults.filter(v => v.isValid);
    if (validRecords.length === 0) {
      alert('No valid records to upload');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    
    const uploadResults = {
      successful: [],
      failed: [],
      total: validRecords.length
    };

    try {
      // Process files and extract all valid data
      const allData = [];
      for (const file of files) {
        try {
          const data = await processFile(file);
          const validData = data.filter((_, index) => {
            const validation = validationResults.find(v => 
              v.file === file.name && v.record === index + 1 && v.isValid
            );
            return validation;
          });
          allData.push(...validData);
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
        }
      }

      // Upload each valid record
      for (let i = 0; i < allData.length; i++) {
        const record = allData[i];
        
        try {
          // Create certificate data structure
          const certificateData = {
            recipientName: record.name,
            recipientEmail: record.email,
            courseName: record.course,
            issueDate: record.issueDate,
            validUntil: record.validUntil,
            grade: record.grade || '',
            institution: record.institution || '',
            description: record.description || ''
          };

          // Upload certificate
          await certificateService.createCertificate(certificateData);
          
          uploadResults.successful.push({
            record: i + 1,
            data: certificateData
          });
        } catch (error) {
          console.error(`Failed to upload record ${i + 1}:`, error);
          uploadResults.failed.push({
            record: i + 1,
            data: record,
            error: error.message
          });
        }

        // Update progress
        setUploadProgress(Math.round(((i + 1) / allData.length) * 100));
      }

      setResults(uploadResults);
    } catch (error) {
      console.error('Bulk upload failed:', error);
      alert('Bulk upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const downloadTemplate = (format) => {
    if (format === 'excel') {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(templateData);
      XLSX.utils.book_append_sheet(wb, ws, 'Certificates');
      XLSX.writeFile(wb, 'certificate_template.xlsx');
    } else if (format === 'csv') {
      const csv = [
        requiredFields.concat(optionalFields).join(','),
        ...templateData.map(row => 
          requiredFields.concat(optionalFields).map(field => row[field] || '').join(',')
        )
      ].join('\n');
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'certificate_template.csv';
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'json') {
      const json = JSON.stringify(templateData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'certificate_template.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const validCount = validationResults.filter(v => v.isValid).length;
  const errorCount = validationResults.filter(v => !v.isValid).length;
  const warningCount = validationResults.reduce((acc, v) => acc + v.warnings.length, 0);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <span className={styles.titleIcon}>📊</span>
          Bulk Certificate Upload
        </h2>
        <p className={styles.subtitle}>
          Upload multiple certificates using Excel, CSV, or JSON files
        </p>
      </div>

      {/* Template Download Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>📋</span>
          Download Templates
        </h3>
        <div className={styles.templateActions}>
          <button 
            className={styles.templateBtn}
            onClick={() => downloadTemplate('excel')}
          >
            <span className={styles.btnIcon}>📄</span>
            Excel Template
          </button>
          <button 
            className={styles.templateBtn}
            onClick={() => downloadTemplate('csv')}
          >
            <span className={styles.btnIcon}>📄</span>
            CSV Template
          </button>
          <button 
            className={styles.templateBtn}
            onClick={() => downloadTemplate('json')}
          >
            <span className={styles.btnIcon}>📄</span>
            JSON Template
          </button>
        </div>
      </div>

      {/* File Upload Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>📤</span>
          Upload Files
        </h3>
        
        <div 
          className={`${styles.dropzone} ${isDragOver ? styles.dragOver : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className={styles.dropzoneContent}>
            <div className={styles.dropzoneIcon}>📁</div>
            <div className={styles.dropzoneText}>
              <h4>Drop files here or click to browse</h4>
              <p>Supports Excel (.xlsx, .xls), CSV (.csv), and JSON (.json) files</p>
            </div>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".xlsx,.xls,.csv,.json"
            onChange={(e) => handleFileSelect(e.target.files)}
            className={styles.fileInput}
          />
        </div>

        {files.length > 0 && (
          <div className={styles.fileList}>
            <h4>Selected Files:</h4>
            {files.map((file, index) => (
              <div key={index} className={styles.fileItem}>
                <span className={styles.fileName}>{file.name}</span>
                <span className={styles.fileSize}>
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Validation Results */}
      {validationResults.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>✅</span>
            Validation Results
          </h3>
          
          <div className={styles.validationSummary}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Valid Records:</span>
              <span className={`${styles.summaryValue} ${styles.success}`}>
                {validCount}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Errors:</span>
              <span className={`${styles.summaryValue} ${styles.error}`}>
                {errorCount}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Warnings:</span>
              <span className={`${styles.summaryValue} ${styles.warning}`}>
                {warningCount}
              </span>
            </div>
          </div>

          {validationResults.some(v => v.errors.length > 0 || v.warnings.length > 0) && (
            <div className={styles.validationDetails}>
              {validationResults.map((validation, index) => (
                <div key={index}>
                  {validation.errors.map((error, i) => (
                    <div key={i} className={styles.errorMessage}>
                      ❌ {error}
                    </div>
                  ))}
                  {validation.warnings.map((warning, i) => (
                    <div key={i} className={styles.warningMessage}>
                      ⚠️ {warning}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {validCount > 0 && (
            <div className={styles.uploadSection}>
              <button 
                className={styles.uploadBtn}
                onClick={handleUpload}
                disabled={isUploading || !isAuthenticated}
              >
                {isUploading ? (
                  <>
                    <div className={styles.spinner}></div>
                    Uploading... ({uploadProgress}%)
                  </>
                ) : (
                  <>
                    <span className={styles.btnIcon}>🚀</span>
                    Upload {validCount} Valid Certificates
                  </>
                )}
              </button>
              
              {isUploading && (
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Upload Results */}
      {results && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>📊</span>
            Upload Results
          </h3>
          
          <div className={styles.resultsSummary}>
            <div className={styles.resultsItem}>
              <span className={styles.resultsLabel}>Total Processed:</span>
              <span className={styles.resultsValue}>{results.total}</span>
            </div>
            <div className={styles.resultsItem}>
              <span className={styles.resultsLabel}>Successful:</span>
              <span className={`${styles.resultsValue} ${styles.success}`}>
                {results.successful.length}
              </span>
            </div>
            <div className={styles.resultsItem}>
              <span className={styles.resultsLabel}>Failed:</span>
              <span className={`${styles.resultsValue} ${styles.error}`}>
                {results.failed.length}
              </span>
            </div>
          </div>

          {results.failed.length > 0 && (
            <div className={styles.failedResults}>
              <h4>Failed Uploads:</h4>
              {results.failed.map((failure, index) => (
                <div key={index} className={styles.failureItem}>
                  <strong>Record {failure.record}:</strong> {failure.error}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>ℹ️</span>
          Instructions
        </h3>
        <div className={styles.instructions}>
          <div className={styles.instructionItem}>
            <h4>Required Fields:</h4>
            <p>name, email, course, issueDate, validUntil</p>
          </div>
          <div className={styles.instructionItem}>
            <h4>Optional Fields:</h4>
            <p>grade, institution, description</p>
          </div>
          <div className={styles.instructionItem}>
            <h4>Date Format:</h4>
            <p>YYYY-MM-DD (e.g., 2024-01-15)</p>
          </div>
          <div className={styles.instructionItem}>
            <h4>Supported Formats:</h4>
            <p>Excel (.xlsx, .xls), CSV (.csv), JSON (.json)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
