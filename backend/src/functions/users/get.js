const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(client);
const tableName = process.env.USERS_TABLE;

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'OPTIONS,GET'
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

        const { userId } = event.pathParameters;

        if (!userId) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'Missing userId parameter'
                })
            };
        }

        const getCommand = new GetCommand({
            TableName: tableName,
            Key: { userId }
        });

        const result = await ddbDocClient.send(getCommand);

        if (!result.Item) {
            return {
                statusCode: 404,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'User not found'
                })
            };
        }

        // Remove sensitive information before returning
        const user = {
            userId: result.Item.userId,
            email: result.Item.email,
            name: result.Item.name,
            companyName: result.Item.companyName,
            createdAt: result.Item.createdAt,
            updatedAt: result.Item.updatedAt,
            isActive: result.Item.isActive,
            onboardingCompleted: result.Item.onboardingCompleted,
            profile: result.Item.profile
        };

        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({
                user
            })
        };

    } catch (error) {
        console.error('Error getting user:', error);
        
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