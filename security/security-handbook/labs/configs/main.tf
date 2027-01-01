# নিরাপদ S3 bucket আর সীমিত security group-এর উদাহরণ
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

variable "vpc_id" { type = string }
variable "office_cidr" { type = string }

resource "aws_s3_bucket" "logs" {
  bucket_prefix = "example-logs-"
}

resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "logs" {
  bucket = aws_s3_bucket.logs.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_security_group" "admin" {
  name_prefix = "admin-ssh-"
  vpc_id      = var.vpc_id
  ingress {
    description = "SSH from office only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.office_cidr]
  }
}
