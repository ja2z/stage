const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const dotenv = require('dotenv');
const { encrypt } = require('@sigmacomputing/node-embed-sdk');

dotenv.config();

const embedcontent = {
    connectionId: '021a9f4f-2423-42f9-9967-465a68129d5b'
};

/**
 * Generate Sigma embed URL with user-specific Databricks token
 * @param {string} OAuthToken - The user's Databricks OAuth access token
 * @returns {Promise<string>} Signed embed URL
 */
async function generateSignedUrl(OAuthToken) {
    try {
        const time = Math.floor(Date.now() / 1000);
        const expirationTime = time + Math.min(parseInt(process.env.SESSION_LENGTH) || 3600, 2592000);

        // Create the JWT token for Sigma embed with the user's Databricks token
        const token = jwt.sign({
            sub: process.env.EMAIL,
            iss: process.env.CLIENT_ID,
            ver: '1.1',
            aud: 'sigmacomputing',
            jti: uuid(),
            iat: time,
            exp: expirationTime,
            connection_oauth_tokens: {
                [embedcontent.connectionId]: encrypt(process.env.SECRET, OAuthToken)
            },
        }, process.env.SECRET, {
            algorithm: 'HS256',
            keyid: process.env.CLIENT_ID
        });

        const decodedToken = jwt.decode(token, { complete: true });
        console.log('Decoded JWT:', JSON.stringify(decodedToken, null, 2));
        
        const signedEmbedUrl = `${process.env.BASE_URL}?:jwt=${encodeURIComponent(token)}&:embed=true`;

        console.log('BASE_URL:', process.env.BASE_URL);
        console.log('CLIENT_ID:', process.env.CLIENT_ID);
        console.log('SESSION_LENGTH:', process.env.SESSION_LENGTH);
        console.log('User Email:', process.env.EMAIL);
        console.log('Signed Embed URL:', signedEmbedUrl);
        console.log('OAuth Token:', OAuthToken);

        return signedEmbedUrl;
    } catch (error) {
        console.error("Failed to generate signed URL:", error);
        throw error;
    }
}

module.exports = { generateSignedUrl };