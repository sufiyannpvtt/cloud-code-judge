# AWS S3 Setup Instructions for Cloud-Based Code Judge Platform

This document provides step-by-step instructions for setting up AWS S3 to store test-case files for the Cloud-Based Code Judge Platform.

## Prerequisites

- An AWS account
- AWS CLI installed and configured on your local machine

## Steps to Set Up AWS S3

1. **Log in to AWS Management Console**
   - Go to the [AWS Management Console](https://aws.amazon.com/console/).
   - Sign in with your AWS account credentials.

2. **Create an S3 Bucket**
   - Navigate to the S3 service from the AWS Management Console.
   - Click on the "Create bucket" button.
   - Enter a unique bucket name (e.g., `cloud-code-judge-test-cases`).
   - Choose the AWS Region where you want to create the bucket.
   - Leave the other settings as default or adjust them according to your requirements.
   - Click on "Create bucket".

3. **Set Bucket Permissions**
   - Select the newly created bucket from the list.
   - Go to the "Permissions" tab.
   - Click on "Block public access" and ensure that public access is blocked for security reasons.
   - If you need to allow specific users or services to access the bucket, configure the bucket policy accordingly.

4. **Upload Test Case Files**
   - Click on the "Upload" button in the bucket overview.
   - Drag and drop your test case files or click "Add files" to select them from your local machine.
   - Click on "Upload" to start the upload process.

5. **Configure CORS (if needed)**
   - If your application requires cross-origin resource sharing (CORS), go to the "Permissions" tab of your bucket.
   - Click on "CORS configuration" and add the necessary rules. For example:
     ```xml
     <?xml version="1.0" encoding="UTF-8"?>
     <CORSConfiguration>
         <CORSRule>
             <AllowedOrigin>*</AllowedOrigin>
             <AllowedMethod>GET</AllowedMethod>
             <AllowedMethod>POST</AllowedMethod>
             <AllowedHeader>*</AllowedHeader>
         </CORSRule>
     </CORSConfiguration>
     ```

6. **Accessing Files from Your Application**
   - Use the AWS SDK or REST API to access the files stored in your S3 bucket from your application.
   - Ensure that you have the necessary IAM roles and permissions set up for your application to interact with S3.

## Conclusion

You have successfully set up an AWS S3 bucket for storing test-case files for the Cloud-Based Code Judge Platform. Make sure to follow best practices for security and access management when using S3.