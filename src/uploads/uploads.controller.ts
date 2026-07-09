import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { Response } from 'express';
import { FileUploadDto } from 'src/uploads/dtos/file-uploadDto';
import { FilesUploadDto } from 'src/uploads/dtos/files-uploadDto';

@Controller('api/uploads')
export class UploadsController {
  @Post()
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiResponse({ status: 200, description: 'File uploaded successfully' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FileUploadDto, description: 'Upload a single file' })
  @UseInterceptors(FileInterceptor('file'))
  public uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File is required');
    return { message: 'File uploaded successfully' };
  }

  @Post('multiple-files')
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiResponse({ status: 200, description: 'Files uploaded successfully' })
  @UseInterceptors(FilesInterceptor('files'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FilesUploadDto, description: 'Upload multiple files' })
  public uploadMultipleFiles(
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (!files || files.length === 0)
      throw new BadRequestException('At least one file is required');
    return { message: 'Files uploaded successfully' };
  }

  @Get(':image')
  @ApiOperation({ summary: 'Get an uploaded image' })
  @ApiResponse({ status: 200, description: 'The image will display' })
  public showUploadedImage(
    @Param('image') image: string,
    @Res() res: Response,
  ) {
    return res.sendFile(image, { root: 'images' });
  }
}
