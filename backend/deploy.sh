#!/bin/bash

# Ledgy AI Backend Deployment Script

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Ledgy AI Backend Deployment${NC}"
echo "=================================="

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if SAM CLI is installed
if ! command -v sam &> /dev/null; then
    echo -e "${RED}❌ AWS SAM CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Get environment parameter (default to dev)
ENVIRONMENT=${1:-dev}
echo -e "${YELLOW}📦 Deploying to environment: ${ENVIRONMENT}${NC}"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
cd src/functions/users
npm install
cd ../../..

# Build the application
echo -e "${YELLOW}🔨 Building application...${NC}"
sam build

# Deploy based on environment
if [ "$ENVIRONMENT" = "dev" ]; then
    echo -e "${YELLOW}🚀 Deploying to development...${NC}"
    sam deploy --parameter-overrides Environment=dev --no-confirm-changeset
elif [ "$ENVIRONMENT" = "prod" ]; then
    echo -e "${YELLOW}🚀 Deploying to production...${NC}"
    echo -e "${RED}⚠️  WARNING: This will deploy to PRODUCTION!${NC}"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        sam deploy --parameter-overrides Environment=prod --no-confirm-changeset
    else
        echo -e "${YELLOW}Deployment cancelled.${NC}"
        exit 0
    fi
else
    echo -e "${RED}❌ Invalid environment: ${ENVIRONMENT}. Use 'dev' or 'prod'${NC}"
    exit 1
fi

# Get outputs
echo -e "${GREEN}✅ Deployment completed!${NC}"
echo -e "${YELLOW}📊 Getting stack outputs...${NC}"

API_URL=$(aws cloudformation describe-stacks \
    --stack-name ledgy-ai-backend \
    --query "Stacks[0].Outputs[?OutputKey=='APIGatewayURL'].OutputValue" \
    --output text)

TABLE_NAME=$(aws cloudformation describe-stacks \
    --stack-name ledgy-ai-backend \
    --query "Stacks[0].Outputs[?OutputKey=='UsersTableName'].OutputValue" \
    --output text)

echo ""
echo -e "${GREEN}🎉 Deployment Summary${NC}"
echo "====================="
echo -e "${YELLOW}API Gateway URL:${NC} $API_URL"
echo -e "${YELLOW}DynamoDB Table:${NC} $TABLE_NAME"
echo -e "${YELLOW}Environment:${NC} $ENVIRONMENT"
echo ""
echo -e "${GREEN}✅ Update your .env.local file with:${NC}"
echo "EXPO_PUBLIC_AWS_API_GATEWAY_URL=$API_URL"
echo ""
echo -e "${GREEN}🚀 Your backend is ready!${NC}"