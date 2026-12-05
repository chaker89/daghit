import { Stack } from 'aws-cdk-lib';
import type { Construct } from 'constructs';

// Scaffold only: Lambda resources will be added after deployment assets and durable persistence are agreed. The service adapter exists in server/src/lambda.ts.
// Account/region are intentionally unspecified so local synthesis does not need an AWS account.
export const createServerStack = (scope: Construct) => {
    return new Stack(scope, 'DaghitServer', {
        description: 'Daghit server infrastructure scaffold; planned deployment target is AWS Lambda.',
        analyticsReporting: false,
    });
};
