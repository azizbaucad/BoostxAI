import { Global, Module } from '@nestjs/common';
import { XApiClient } from '../utils/x-api.client';

@Global()
@Module({
  providers: [XApiClient],
  exports: [XApiClient],
})
export class XApiModule {}
