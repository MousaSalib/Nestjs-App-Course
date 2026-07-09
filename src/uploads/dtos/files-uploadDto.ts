import { ApiProperty } from '@nestjs/swagger';
import { Express } from 'express';

export class FilesUploadDto {
  @ApiProperty({
    type: 'array',
    name: 'files',
    description: 'Array of files to upload',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  file: Express.Multer.File;
}
