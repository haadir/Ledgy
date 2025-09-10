const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand } = require('@aws-sdk/lib-dynamodb');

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

        const { email } = event.pathParameters;

        if (!email) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'Missing email parameter'
                })
            };
        }

        // Query by email using GSI
        const queryCommand = new QueryCommand({
            TableName: tableName,
            IndexName: 'EmailIndex',
            KeyConditionExpression: 'email = :email',
            ExpressionAttributeValues: {
                ':email': decodeURIComponent(email)
            },
            ProjectionExpression: 'userId, email, #name, onboardingCompleted',
            ExpressionAttributeNames: {
                '#name': 'name'
            }
        });

        const result = await ddbDocClient.send(queryCommand);

        const userExists = result.Items && result.Items.length > 0;
        const user = userExists ? result.Items[0] : null;

        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({
                exists: userExists,
                user: user ? {
                    userId: user.userId,
                    email: user.email,
                    name: user.name,
                    onboardingCompleted: user.onboardingCompleted || false
                } : null
            })
        };

    } catch (error) {
        console.error('Error checking user existence:', error);
        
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