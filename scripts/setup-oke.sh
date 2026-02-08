#!/bin/bash
# Oracle Cloud Infrastructure (OCI) Setup Script for OKE Cluster

set -e

echo "=== Oracle Cloud OKE Cluster Setup ==="

# Variables
COMPARTMENT_ID="${OCI_COMPARTMENT_ID}"
CLUSTER_NAME="todo-oke-cluster"
K8S_VERSION="v1.28.2"
NODE_POOL_NAME="todo-node-pool"
NODE_SHAPE="VM.Standard.E2.1.Micro"
NODE_COUNT=2

if ! command -v oci &> /dev/null; then
    echo "Error: OCI CLI not installed"
    exit 1
fi

if [ -z "$COMPARTMENT_ID" ]; then
    echo "Error: OCI_COMPARTMENT_ID not set"
    exit 1
fi

echo "Creating VCN..."
VCN_ID=$(oci network vcn create \
    --compartment-id "$COMPARTMENT_ID" \
    --display-name "todo-vcn" \
    --cidr-block "10.0.0.0/16" \
    --query 'data.id' \
    --raw-output)

echo "Creating Internet Gateway..."
IGW_ID=$(oci network internet-gateway create \
    --compartment-id "$COMPARTMENT_ID" \
    --vcn-id "$VCN_ID" \
    --is-enabled true \
    --display-name "todo-igw" \
    --query 'data.id' \
    --raw-output)

echo "Creating Route Table..."
RT_ID=$(oci network route-table create \
    --compartment-id "$COMPARTMENT_ID" \
    --vcn-id "$VCN_ID" \
    --display-name "todo-rt" \
    --route-rules "[{\"destination\":\"0.0.0.0/0\",\"networkEntityId\":\"$IGW_ID\"}]" \
    --query 'data.id' \
    --raw-output)

echo "Creating Subnet..."
SUBNET_ID=$(oci network subnet create \
    --compartment-id "$COMPARTMENT_ID" \
    --vcn-id "$VCN_ID" \
    --cidr-block "10.0.1.0/24" \
    --display-name "todo-subnet" \
    --route-table-id "$RT_ID" \
    --query 'data.id' \
    --raw-output)

echo "Creating OKE Cluster..."
CLUSTER_ID=$(oci ce cluster create \
    --compartment-id "$COMPARTMENT_ID" \
    --name "$CLUSTER_NAME" \
    --kubernetes-version "$K8S_VERSION" \
    --vcn-id "$VCN_ID" \
    --service-lb-subnet-ids "[\"$SUBNET_ID\"]" \
    --wait-for-state ACTIVE \
    --query 'data.id' \
    --raw-output)

echo "Creating Node Pool..."
NODE_POOL_ID=$(oci ce node-pool create \
    --cluster-id "$CLUSTER_ID" \
    --compartment-id "$COMPARTMENT_ID" \
    --name "$NODE_POOL_NAME" \
    --node-shape "$NODE_SHAPE" \
    --size "$NODE_COUNT" \
    --subnet-ids "[\"$SUBNET_ID\"]" \
    --wait-for-state ACTIVE \
    --query 'data.id' \
    --raw-output)

echo "Configuring kubectl..."
oci ce cluster create-kubeconfig \
    --cluster-id "$CLUSTER_ID" \
    --file ~/.kube/config \
    --token-version 2.0.0

kubectl get nodes

echo "=== Setup Complete ==="
echo "Cluster ID: $CLUSTER_ID"
