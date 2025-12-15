# AWS S3 Setup for Code Judge Platform

This guide explains how to set up AWS S3 for storing test case files and other assets for the Code Judge Platform.

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI configured with your credentials
- IAM user with S3 permissions

## Step 1: Create S3 Bucket

```bash
# Create a new S3 bucket for test cases
aws s3 mb s3://code-judge-test-cases --region us-east-1

# Enable versioning (optional but recommended)
aws s3api put-bucket-versioning \
    --bucket code-judge-test-cases \
    --versioning-configuration Status=Enabled
```

## Step 2: Configure Bucket Policy

Create a bucket policy to allow your EC2 instance to access the bucket:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowEC2Access",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::YOUR_ACCOUNT_ID:role/EC2-S3-Access-Role"
            },
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::code-judge-test-cases/*"
        },
        {
            "Sid": "AllowEC2ListBucket",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::YOUR_ACCOUNT_ID:role/EC2-S3-Access-Role"
            },
            "Action": "s3:ListBucket",
            "Resource": "arn:aws:s3:::code-judge-test-cases"
        }
    ]
}
```

Apply the policy:

```bash
aws s3api put-bucket-policy \
    --bucket code-judge-test-cases \
    --policy file://bucket-policy.json
```

## Step 3: Create IAM Role for EC2

1. Go to AWS IAM Console
2. Create a new role for EC2
3. Attach the following policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::code-judge-test-cases",
                "arn:aws:s3:::code-judge-test-cases/*"
            ]
        }
    ]
}
```

## Step 4: Attach Role to EC2 Instance

1. Go to EC2 Console
2. Select your instance
3. Actions → Security → Modify IAM Role
4. Select the role you created

## Step 5: Configure CORS (if needed)

If you need to access S3 from the frontend, configure CORS:

```json
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
            "AllowedOrigins": ["https://yourdomain.com"],
            "ExposeHeaders": ["ETag"],
            "MaxAgeSeconds": 3000
        }
    ]
}
```

Apply CORS configuration:

```bash
aws s3api put-bucket-cors \
    --bucket code-judge-test-cases \
    --cors-configuration file://cors-config.json
```

## Step 6: Test S3 Access

Test the S3 configuration from your EC2 instance:

```bash
# List bucket contents
aws s3 ls s3://code-judge-test-cases/

# Upload a test file
echo "Hello World" > test.txt
aws s3 cp test.txt s3://code-judge-test-cases/test.txt

# Download the file
aws s3 cp s3://code-judge-test-cases/test.txt downloaded-test.txt

# Clean up
rm test.txt downloaded-test.txt
aws s3 rm s3://code-judge-test-cases/test.txt
```

## Step 7: Environment Variables

Update your application environment variables:

```bash
# In your .env file or ecosystem.config.js
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=code-judge-test-cases
```

## Security Best Practices

1. **Use IAM Roles**: Instead of access keys, use IAM roles attached to EC2 instances
2. **Least Privilege**: Only grant necessary S3 permissions
3. **Bucket Encryption**: Enable server-side encryption
4. **Access Logging**: Enable S3 access logging for audit trails
5. **Lifecycle Policies**: Set up lifecycle policies to manage old files

## Monitoring and Logging

1. **CloudTrail**: Enable CloudTrail to log S3 API calls
2. **CloudWatch**: Monitor S3 metrics and set up alarms
3. **S3 Access Logs**: Enable access logging for detailed request tracking

## Cost Optimization

1. **Storage Classes**: Use appropriate storage classes (Standard, IA, Glacier)
2. **Lifecycle Policies**: Automatically transition old files to cheaper storage
3. **Monitoring**: Use AWS Cost Explorer to monitor S3 costs

## Troubleshooting

### Common Issues

1. **Access Denied**: Check IAM permissions and bucket policy
2. **CORS Errors**: Verify CORS configuration
3. **Network Issues**: Check security groups and VPC configuration

### Useful Commands

```bash
# Check bucket policy
aws s3api get-bucket-policy --bucket code-judge-test-cases

# Check CORS configuration
aws s3api get-bucket-cors --bucket code-judge-test-cases

# List all objects
aws s3 ls s3://code-judge-test-cases/ --recursive

# Sync local directory to S3
aws s3 sync ./test-cases/ s3://code-judge-test-cases/test-cases/
```

## Next Steps

1. Upload your test case files to S3
2. Update your application to use S3 for file storage
3. Set up automated backups
4. Configure monitoring and alerting
