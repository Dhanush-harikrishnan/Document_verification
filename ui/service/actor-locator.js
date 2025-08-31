import {
  createActor as createImageActor,
  canisterId as imageCanisterId
} from "../declarations/image"

export const makeActor = (canisterId, createActor) => {
  console.log("Creating actor with:")
  console.log("- Canister ID:", canisterId)
  console.log("- IC Host:", process.env.NEXT_PUBLIC_IC_HOST)
  
  return createActor(canisterId, {
    agentOptions: {
      host: process.env.NEXT_PUBLIC_IC_HOST
    }
  })
}

export function makeImageActor() {
  return makeActor(imageCanisterId, createImageActor)
}
