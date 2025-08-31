export const debugFileComparison = async (file1, file2) => {
  console.log("=== DEBUG FILE COMPARISON ===")
  
  // Basic file info
  console.log("File 1:")
  console.log("- Name:", file1.name)
  console.log("- Size:", file1.size)
  console.log("- Type:", file1.type)
  console.log("- Last Modified:", file1.lastModified)
  
  console.log("File 2:")
  console.log("- Name:", file2.name)
  console.log("- Size:", file2.size)
  console.log("- Type:", file2.type)
  console.log("- Last Modified:", file2.lastModified)
  
  // Convert to ArrayBuffer
  const arrayBuffer1 = await file1.arrayBuffer()
  const arrayBuffer2 = await file2.arrayBuffer()
  
  console.log("ArrayBuffer sizes:")
  console.log("- File 1:", arrayBuffer1.byteLength)
  console.log("- File 2:", arrayBuffer2.byteLength)
  
  // Convert to Uint8Array
  const uint8Array1 = new Uint8Array(arrayBuffer1)
  const uint8Array2 = new Uint8Array(arrayBuffer2)
  
  console.log("Uint8Array sizes:")
  console.log("- File 1:", uint8Array1.length)
  console.log("- File 2:", uint8Array2.length)
  
  // Compare first 20 bytes
  console.log("First 20 bytes comparison:")
  console.log("File 1:", Array.from(uint8Array1.slice(0, 20)))
  console.log("File 2:", Array.from(uint8Array2.slice(0, 20)))
  
  // Check if arrays are identical
  const areIdentical = uint8Array1.length === uint8Array2.length && 
    uint8Array1.every((val, i) => val === uint8Array2[i])
  
  console.log("Are byte arrays identical?", areIdentical)
  
  return areIdentical
}
