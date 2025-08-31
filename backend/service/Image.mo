import Trie "mo:base/Trie";

import ImageType "../model/ImageType";
import ImageStoreHelper "../helper/ImageStoreHelper";
import Sha256 "../helper/Sha256";

actor ImageBucket {

  type ImageId = ImageType.ImageId;
  type ImageObject = ImageType.ImageObject;

  stable var imageObjectStore : Trie.Trie<ImageId, ImageObject> = Trie.empty();

  // atomic, no await allowed
  public func create(image: ImageObject) : async ImageId {
    let imageId = ImageType.generateNewRemoteObjectId();
    imageObjectStore := ImageStoreHelper.addNewImage(imageObjectStore, image, imageId);

    return imageId;
  };

  // Verifies if two images are the same using SHA256
  public query func verifyImage(image1: ImageObject, image2: ImageObject) : async Bool {
    return Sha256.isSameDocument(image1, image2);
  };

  public query func getImageById(id: ImageId) : async ?ImageObject {
    return ImageStoreHelper.getImageById(id, imageObjectStore);
  };

  // atomic, no await allowed
  public func delete(id: ImageId) : async () {
    imageObjectStore := ImageStoreHelper.removeImage(imageObjectStore, id);
  };

};