const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, UpdateCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(client);
const tableName = process.env.USERS_TABLE;

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'OPTIONS,PUT'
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
        const body = JSON.parse(event.body);

        if (!userId) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'Missing userId parameter'
                })
            };
        }

        // Build update expression dynamically
        let updateExpression = 'SET updatedAt = :updatedAt';
        let expressionAttributeValues = {
            ':updatedAt': new Date().toISOString()
        };
        let expressionAttributeNames = {};

        // Handle updatable fields
        const updatableFields = ['name', 'companyName', 'onboardingCompleted', 'isActive', 'profile'];
        
        updatableFields.forEach(field => {
            if (body[field] !== undefined) {
                if (field === 'name') {
                    updateExpression += ', #name = :name';
                    expressionAttributeNames['#name'] = 'name';
                    expressionAttributeValues[':name'] = body[field];
                } else {
                    updateExpression += `, ${field} = :${field}`;
                    expressionAttributeValues[`:${field}`] = body[field];
                }
            }
        });

        const updateCommand = new UpdateCommand({
            TableName: tableName,
            Key: { userId },
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
            ConditionExpression: 'attribute_exists(userId)',
            ReturnValues: 'ALL_NEW'
        });

        const result = await ddbDocClient.send(updateCommand);

        // Return updated user (excluding sensitive info)
        const updatedUser = {
            userId: result.Attributes.userId,
            email: result.Attributes.email,
            name: result.Attributes.name,
            companyName: result.Attributes.companyName,
            createdAt: result.Attributes.createdAt,
            updatedAt: result.Attributes.updatedAt,
            isActive: result.Attributes.isActive,
            onboardingCompleted: result.Attributes.onboardingCompleted,
            profile: result.Attributes.profile
        };

        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({
                message: 'User updated successfully',
                user: updatedUser
            })
        };

    } catch (error) {
        console.error('Error updating user:', error);
        
        if (error.name === 'ConditionalCheckFailedException') {
            return {
                statusCode: 404,
                headers: corsHeaders,
                body: JSON.stringify({
                    error: 'User not found'
                })
            };
        }
        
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