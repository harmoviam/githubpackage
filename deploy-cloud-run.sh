#!/bin/bash
# Quick deployment script for Cloud Run

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== HarmoviaJobs Cloud Run Deployment ===${NC}\n"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}Error: gcloud CLI is not installed${NC}"
    echo "Install from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    echo "Install from: https://www.docker.com/get-started"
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

# Get region
read -p "Enter region (default: us-central1): " REGION
REGION=${REGION:-us-central1}
echo -e "${GREEN}Region: ${REGION}${NC}"

# Get database connection string
read -p "Enter DATABASE_URL (or press Enter to set later): " DATABASE_URL

# Service name
SERVICE_NAME="harmoviajobs"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

echo -e "\n${YELLOW}Building Docker image...${NC}"
docker build -t ${IMAGE_NAME} .

echo -e "\n${YELLOW}Pushing image to Container Registry...${NC}"
docker push ${IMAGE_NAME}

echo -e "\n${YELLOW}Deploying to Cloud Run...${NC}"

# Build deployment command
DEPLOY_CMD="gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_NAME} \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production"

if [ ! -z "$DATABASE_URL" ]; then
    DEPLOY_CMD="${DEPLOY_CMD} --set-env-vars DATABASE_URL=\"${DATABASE_URL}\""
fi

# Execute deployment
eval $DEPLOY_CMD

echo -e "\n${GREEN}✅ Deployment complete!${NC}"
echo -e "${GREEN}Get your service URL:${NC}"
gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format="value(status.url)"

echo -e "\n${YELLOW}Note: If you haven't set DATABASE_URL, set it now:${NC}"
echo "  gcloud run services update ${SERVICE_NAME} \\"
echo "    --set-env-vars DATABASE_URL=\"your-connection-string\" \\"
echo "    --region ${REGION}"

