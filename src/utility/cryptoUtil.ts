import CryptoJS from "crypto-js";

const secretKey = "$KCCS$";

export const encryptId = (id: number) => {
  return CryptoJS.AES.encrypt(id.toString(), secretKey).toString();
};

export const decryptId = (encryptedId: string) => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedId, secretKey);
    return parseInt(bytes.toString(CryptoJS.enc.Utf8), 10);
  } catch (error) {
    console.error("Invalid ID or Decryption Failed", error);
    return null;
  }
};
