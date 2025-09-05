import React, { useState, useCallback } from 'react';
import Head from 'next/head';
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';
import styles from '../ui/styles/BulkUpload.module.css';

export default function BulkUpload() {
  const [uploadedData, setUploadedData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState([]);
  const [fileInfo, setFileInfo] = useState(null);

  // Required columns for certificate data
  const requiredColumns = [
    'studentName',
    'institutionName', 
    'courseType',
    'issueDate',
    'grade',
    'registrationNumber',
    'institutionCode',
    'certificateType'
  ];

  // Process uploaded file
  const processFile = useCallback((file) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        let data = [];
        const fileExtension = file.name.split('.').pop().toLowerCase();
        
        if (fileExtension === 'xlsx' || fileExtension === 'xls') {
          // Process Excel file
          const workbook = XLSX.read(e.target.result, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          data = XLSX.utils.sheet_to_json(worksheet);
        } else if (fileExtension === 'csv') {
          // Process CSV file
          const text = e.target.result;
          const lines = text.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          
          data = lines.slice(1).filter(line => line.trim()).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            const obj = {};
            headers.forEach((header, index) => {
              obj[header] = values[index] || '';
            });
            return obj;
          });
        } else if (fileExtension === 'json') {
          // Process JSON file
          const jsonData = JSON.parse(e.target.result);
          data = Array.isArray(jsonData) ? jsonData : jsonData.certificates || [jsonData];
        }

        setFileInfo({
          name: file.name,
          size: file.size,
          type: file.type,
          recordCount: data.length
        });

        setUploadedData(data);
        validateData(data);
      } catch (error) {
        console.error('Error processing file:', error);
        alert('Error processing file. Please check the format and try again.');
      }
    };

    if (file.name.endsWith('.csv') || file.name.endsWith('.json')) {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  }, []);

  // Validate uploaded data
  const validateData = (data) => {
    const errors = [];
    
    data.forEach((row, index) => {
      // Check required fields
      requiredColumns.forEach(column => {
        if (!row[column] || row[column].toString().trim() === '') {
          errors.push({
            row: index + 1,
            field: column,
            error: 'Required field is missing',
            value: row[column]
          });
        }
      });

      // Validate date format
      if (row.issueDate && !isValidDate(row.issueDate)) {
        errors.push({
          row: index + 1,
          field: 'issueDate',
          error: 'Invalid date format. Use YYYY-MM-DD',
          value: row.issueDate
        });
      }

      // Validate registration number uniqueness
      const duplicateReg = data.filter(r => r.registrationNumber === row.registrationNumber);
      if (duplicateReg.length > 1) {
        errors.push({
          row: index + 1,
          field: 'registrationNumber',
          error: 'Duplicate registration number',
          value: row.registrationNumber
        });
      }
    });

    setValidationErrors(errors);
  };

  // Check if date is valid
  const isValidDate = (dateString) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  };

  // Handle file drop
  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  // Configure dropzone
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
      'application/json': ['.json']
    },
    multiple: false
  });

  // Process bulk upload
  const processBulkUpload = async () => {
    if (validationErrors.length > 0) {
      alert('Please fix validation errors before uploading.');
      return;
    }

    setIsProcessing(true);
    setUploadProgress(0);

    try {
      // Simulate processing with progress updates
      for (let i = 0; i < uploadedData.length; i++) {
        // Here you would call your certificate creation API
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate processing time
        
        const progress = ((i + 1) / uploadedData.length) * 100;
        setUploadProgress(progress);
      }

      alert(`Successfully processed ${uploadedData.length} certificates!`);
      setUploadedData([]);
      setFileInfo(null);
    } catch (error) {
      console.error('Error processing bulk upload:', error);
      alert('Error processing bulk upload. Please try again.');
    } finally {
      setIsProcessing(false);
      setUploadProgress(0);
    }
  };

  // Download template files
  const downloadTemplate = (format) => {
    const templateData = [{
      studentName: 'John Doe',
      institutionName: 'Massachusetts Institute of Technology',
      courseType: 'Computer Science',
      issueDate: '2024-05-15',
      grade: 'A+',
      registrationNumber: 'MIT2024CS001',
      institutionCode: 'MIT001',
      certificateType: 'Bachelor\'s Degree',
      additionalNotes: 'Magna Cum Laude',
      contactEmail: 'john.doe@email.com'
    }];

    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(templateData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Certificates');
      XLSX.writeFile(wb, 'certificate_template.xlsx');
    } else if (format === 'csv') {
      const headers = Object.keys(templateData[0]).join(',');
      const row = Object.values(templateData[0]).map(val => `"${val}"`).join(',');
      const csvContent = headers + '\n' + row;
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'certificate_template.csv';
      a.click();
    }
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>Bulk Upload - Document Verification System</title>
        <meta name="description" content="Upload multiple certificates at once" />
      </Head>

      <div className={styles.backgroundContainer}>
        <div className={styles.backgroundGrid}></div>
        <div className={styles.gradientOrb}></div>
        <div className={styles.gradientOrb}></div>
      </div>

      <div className={styles.content}>
        <div className={styles.header}>
          <h1>📊 Bulk Certificate Upload</h1>
          <p>Upload multiple certificates using Excel, CSV, or JSON files</p>
        </div>

        <div className={styles.templateSection}>
          <h2>📋 Download Templates</h2>
          <div className={styles.templateButtons}>
            <button onClick={() => downloadTemplate('excel')} className={styles.templateBtn}>
              📊 Download Excel Template
            </button>
            <button onClick={() => downloadTemplate('csv')} className={styles.templateBtn}>
              📄 Download CSV Template
            </button>
          </div>
        </div>

        <div className={styles.uploadSection}>
          <div {...getRootProps()} className={`${styles.dropzone} ${isDragActive ? styles.active : ''}`}>
            <input {...getInputProps()} />
            <div className={styles.dropzoneContent}>
              <div className={styles.uploadIcon}>📁</div>
              {isDragActive ? (
                <p>Drop the file here...</p>
              ) : (
                <div>
                  <p>Drag & drop a file here, or <span>click to select</span></p>
                  <small>Supports: .xlsx, .xls, .csv, .json (Max 50MB)</small>
                </div>
              )}
            </div>
          </div>

          {fileInfo && (
            <div className={styles.fileInfo}>
              <h3>📄 File Information</h3>
              <div className={styles.fileDetails}>
                <p><strong>Name:</strong> {fileInfo.name}</p>
                <p><strong>Size:</strong> {(fileInfo.size / 1024 / 1024).toFixed(2)} MB</p>
                <p><strong>Records:</strong> {fileInfo.recordCount}</p>
              </div>
            </div>
          )}
        </div>

        {validationErrors.length > 0 && (
          <div className={styles.errorSection}>
            <h3>❌ Validation Errors</h3>
            <div className={styles.errorList}>
              {validationErrors.slice(0, 10).map((error, index) => (
                <div key={index} className={styles.errorItem}>
                  <span className={styles.errorRow}>Row {error.row}</span>
                  <span className={styles.errorField}>{error.field}</span>
                  <span className={styles.errorMessage}>{error.error}</span>
                  <span className={styles.errorValue}>"{error.value}"</span>
                </div>
              ))}
              {validationErrors.length > 10 && (
                <p className={styles.moreErrors}>
                  ... and {validationErrors.length - 10} more errors
                </p>
              )}
            </div>
          </div>
        )}

        {uploadedData.length > 0 && (
          <div className={styles.previewSection}>
            <h3>👀 Data Preview</h3>
            <div className={styles.previewTable}>
              <table>
                <thead>
                  <tr>
                    {requiredColumns.map(column => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {uploadedData.slice(0, 5).map((row, index) => (
                    <tr key={index}>
                      {requiredColumns.map(column => (
                        <td key={column}>{row[column] || '-'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {uploadedData.length > 5 && (
                <p className={styles.moreRows}>
                  ... and {uploadedData.length - 5} more rows
                </p>
              )}
            </div>
          </div>
        )}

        {isProcessing && (
          <div className={styles.progressSection}>
            <h3>⚡ Processing Upload</h3>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p>{uploadProgress.toFixed(1)}% Complete</p>
          </div>
        )}

        {uploadedData.length > 0 && !isProcessing && (
          <div className={styles.actionSection}>
            <button 
              onClick={processBulkUpload}
              className={styles.processBtn}
              disabled={validationErrors.length > 0}
            >
              🚀 Process Bulk Upload ({uploadedData.length} records)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
