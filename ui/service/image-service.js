import { arrayBufferToImgSrc } from "../utils/image"
import { makeImageActor } from "./actor-locator"

export const loadImage = async id => {
  const actorService = await makeImageActor()
  const result = await actorService.getImageById(id)
  if (result.length == 0) {
    return null
  }

  const imageArray = result[0]
  const imageSource = arrayBufferToImgSrc(imageArray)
  return imageSource
}

export const verifyImagesAreSame = async (imageArray1, imageArray2) => {
  try {
    console.log("=== IMAGE SERVICE DEBUG ===")
    console.log("Creating image actor...")
    const actorService = makeImageActor()
    console.log("Actor created successfully")
    
    console.log("Calling verifyImage with arrays of length:", imageArray1.length, imageArray2.length)
    // imageArray1 and imageArray2 should be [Nat8] arrays
    const result = await actorService.verifyImage(imageArray1, imageArray2)
    console.log("verifyImage result:", result)
    return result
  } catch (error) {
    console.error("Error in verifyImagesAreSame:", error)
    throw error
  }
}
