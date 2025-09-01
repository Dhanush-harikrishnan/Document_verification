import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export type ImageId = string;
export type ImageObject = Uint8Array | number[];
export interface _SERVICE {
  'create' : ActorMethod<[ImageObject], ImageId>,
  'delete' : ActorMethod<[ImageId], undefined>,
  'getImageById' : ActorMethod<[ImageId], [] | [ImageObject]>,
  'verifyImage' : ActorMethod<[ImageObject, ImageObject], boolean>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
