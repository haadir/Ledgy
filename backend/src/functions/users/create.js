const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, GetCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

const client = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(client);
const tableName = process.env.USERS_TABLE;

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'OPTIONS,POST'
};

exports.handler = async (event) => {
    try {
        // Handle CORS preflight
        if (event.httpMethod === 'OPTIONS') {
            return {
                statusCode: 200,
                headers: corsHeaders,
                body: ''
            };
        }

        const body = JSON.parse(event.body);
        const { googleId, email, name, companyName } = body;

        // Validate required fields
        if (!googleId || !email || !name) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'Missing required fields: googleId, email, name'
                })
            };
        }

        // Check if user already exists by email
        const existingUserCommand = new GetCommand({
            TableName: tableName,
            Key: { userId: googleId }
        });

        const existingUser = await ddbDocClient.send(existingUserCommand);
        
        if (existingUser.Item) {
            return {
                statusCode: 409,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'User already exists',
                    user: existingUser.Item
                })
            };
        }

        // Create new user
        const userId = googleId; // Use Google ID as primary key
        const timestamp = new Date().toISOString();
        
        const user = {
            userId,
            email,
            name,
            companyName: companyName || null,
            createdAt: timestamp,
            updatedAt: timestamp,
            isActive: true,
            onboardingCompleted: true,
            profile: {
                preferences: {},
                settings: {}
            }
        };

        const putCommand = new PutCommand({
            TableName: tableName,
            Item: user,
            ConditionExpression: 'attribute_not_exists(userId)'
        });

        await ddbDocClient.send(putCommand);

        return {
            statusCode: 201,
            headers: corsHeaders,
            body: JSON.stringify({
                message: 'User created successfully',
                user: {
                    userId: user.userId,
                    email: user.email,
                    name: user.name,
                    companyName: user.companyName,
                    createdAt: user.createdAt
                }
            })
        };

    } catch (error) {
        console.error('Error creating user:', error);
        
        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({
                error: 'Internal server error',
                message: error.message
            })
        };
    }
};