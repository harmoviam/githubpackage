#!/bin/bash
# Quick deployment script for App Engine

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== HarmoviaJobs App Engine Deployment ===${NC}\n"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}Error: gcloud CLI is not installed${NC}"
    echo "Install from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get project ID
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)
if [ -z "$PROJECT_ID" ]; then
    echo -e "${YELLOW}No project set. Please set a project:${NC}"
    echo "  gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo -e "${GREEN}Project: ${PROJECT_ID}${NC}"

# Check if app.yaml exists
if [ ! -f "app.yaml" ]; then
    echo -e "${RED}Error: app.yaml not found${NC}"
    exit 1
fi

# Get database connection string
read -p "Enter DATABASE_URL (or press Enter to set later): " DATABASE_URL

echo -e "\n${YELLOW}Deploying to App Engine...${NC}"

# Build deployment command
if [ ! -z "$DATABASE_URL" ]; then
    gcloud app deploy --set-env-vars DATABASE_URL="${DATABASE_URL},NODE_ENV=production"
else
    gcloud app deploy
fi

echo -e "\n${GREEN}✅ Deployment complete!${NC}"
echo -e "${GREEN}Your app is available at:${NC}"
gcloud app browse

echo -e "\n${YELLOW}Note: If you haven't set DATABASE_URL, set it now:${NC}"
echo "  gcloud app deploy --set-env-vars DATABASE_URL=\"your-connection-string\""

