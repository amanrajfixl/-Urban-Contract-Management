const axios = require('axios');
const FormData = require('form-data');

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;
const PINATA_JWT = process.env.PINATA_JWT;

const pinataAxios = axios.create({
  baseURL: 'https://api.pinata.cloud',
  headers: {
    'Authorization': `Bearer ${PINATA_JWT}`
  }
});

const uploadToPinata = async (fileBuffer, fileName) => {
  try {
    const formData = new FormData();
    formData.append('file', fileBuffer, fileName);

    const metadata = JSON.stringify({
      name: fileName,
      keyvalues: {
        uploadedBy: 'urban-contract-system',
        timestamp: new Date().toISOString()
      }
    });
    formData.append('pinataMetadata', metadata);

    const options = JSON.stringify({
      cidVersion: 1
    });
    formData.append('pinataOptions', options);

    const response = await pinataAxios.post('/pinning/pinFileToIPFS', formData, {
      headers: {
        ...formData.getHeaders()
      },
      maxBodyLength: Infinity
    });

    return {
      ipfsHash: response.data.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      size: response.data.PinSize,
      timestamp: response.data.Timestamp
    };
  } catch (error) {
    console.error('Pinata upload error:', error.response?.data || error.message);
    throw new Error('Failed to upload file to IPFS');
  }
};

const getFromPinata = async (ipfsHash) => {
  try {
    const url = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
    return url;
  } catch (error) {
    console.error('Pinata retrieval error:', error);
    throw new Error('Failed to retrieve file from IPFS');
  }
};

module.exports = {
  uploadToPinata,
  getFromPinata
};
