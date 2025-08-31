// Utility functions for certificate verification

/**
 * Generate SHA-256 hash from file
 * @param {File} file - The file to hash
 * @returns {Promise<string>} - The SHA-256 hash as hex string
 */
export async function generateSHA256Hash(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = async function(event) {
      try {
        const arrayBuffer = event.target.result
        
        // Use Web Crypto API for SHA-256 hashing (browser environment)
        if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
          const hashBuffer = await window.crypto.subtle.digest('SHA-256', arrayBuffer)
          const hashArray = Array.from(new Uint8Array(hashBuffer))
          const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
          resolve(hashHex)
        } else {
          // Fallback for environments without crypto.subtle
          reject(new Error('Web Crypto API not available'))
        }
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = function() {
      reject(new Error('Failed to read file'))
    }
    
    reader.readAsArrayBuffer(file)
  })
}

/**
 * Generate SHA-256 hash from file using Node.js crypto (for server-side)
 * @param {Buffer} buffer - The file buffer
 * @returns {string} - The SHA-256 hash as hex string
 */
export function generateSHA256HashSync(buffer) {
  if (typeof window !== 'undefined') {
    throw new Error('This function is for server-side use only')
  }
  
  // Import crypto only on server-side
  const crypto = require('crypto')
  const hash = crypto.createHash('sha256')
  hash.update(buffer)
  return hash.digest('hex')
}

/**
 * Validate if a string is a valid SHA-256 hash
 * @param {string} hash - The hash to validate
 * @returns {boolean} - True if valid SHA-256 hash format
 */
export function isValidSHA256Hash(hash) {
  if (typeof hash !== 'string') return false
  if (hash.length !== 64) return false
  return /^[a-fA-F0-9]{64}$/.test(hash)
}

/**
 * Generate a certificate ID from institution and student info
 * @param {string} institutionCode - Unique institution code
 * @param {string} studentId - Student identifier
 * @param {string} courseCode - Course/program code
 * @param {number} year - Year of graduation
 * @returns {string} - Formatted certificate ID
 */
export function generateCertificateId(institutionCode, studentId, courseCode, year) {
  const cleanInstitution = institutionCode.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const cleanStudentId = studentId.replace(/[^A-Z0-9]/g, '')
  const cleanCourseCode = courseCode.toUpperCase().replace(/[^A-Z0-9]/g, '')
  
  return `${cleanInstitution}-${cleanStudentId}-${cleanCourseCode}-${year}`
}

/**
 * Format timestamp to readable date
 * @param {number} timestamp - Unix timestamp in nanoseconds (IC format)
 * @returns {string} - Formatted date string
 */
export function formatTimestamp(timestamp) {
  // IC timestamps are in nanoseconds, convert to milliseconds
  const date = new Date(Number(timestamp) / 1000000)
  return date.toLocaleString()
}

/**
 * Compare two files byte-by-byte
 * @param {File} file1 - First file
 * @param {File} file2 - Second file
 * @returns {Promise<boolean>} - True if files are identical
 */
export async function compareFiles(file1, file2) {
  if (file1.size !== file2.size) {
    return false
  }
  
  const hash1 = await generateSHA256Hash(file1)
  const hash2 = await generateSHA256Hash(file2)
  
  return hash1 === hash2
}

/**
 * Extract file extension
 * @param {string} filename - The filename
 * @returns {string} - File extension in lowercase
 */
export function getFileExtension(filename) {
  return filename.split('.').pop().toLowerCase()
}

/**
 * Validate file type for certificate verification
 * @param {File} file - The file to validate
 * @returns {boolean} - True if acceptable file type
 */
export function isValidCertificateFile(file) {
  const allowedTypes = ['pdf', 'png', 'jpg', 'jpeg']
  const extension = getFileExtension(file.name)
  return allowedTypes.includes(extension)
}

export default {
  generateSHA256Hash,
  generateSHA256HashSync,
  isValidSHA256Hash,
  generateCertificateId,
  formatTimestamp,
  compareFiles,
  getFileExtension,
  isValidCertificateFile
}
