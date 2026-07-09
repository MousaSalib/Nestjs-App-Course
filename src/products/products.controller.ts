import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
} from '@nestjs/swagger';
import { CreateProductDto } from '../products/dtos/create-product.dto';
import { UpdateProductDto } from '../products/dtos/update-product.dto';
import { ProductsService } from '../products/products.service';
import { Roles } from '../users/decorators/auth-roles.decorator';
import { CurrentUser } from '../users/decorators/current-user.decorator';
import { AuthRoleGuard } from '../users/guards/auth-roles.guard';
import { UserType } from '../utils/enums';
import { PayloadType } from '../utils/types';

@Controller('/api/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({
    status: 201,
    description: 'Product created successfully',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  public createNewProduct(
    @Body() body: CreateProductDto,
    @CurrentUser() payload: PayloadType,
  ) {
    return this.productsService.createProduct(body, payload.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products with optional filters' })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully',
  })
  @ApiQuery({
    name: 'title',
    required: false,
    description: 'Filter products by title',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    description:
      'Filter products with price greater than or equal to this value',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    description: 'Filter products with price less than or equal to this value',
  })
  public getAllProducts(
    @Query('title') title?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    return this.productsService.getProducts(title, minPrice, maxPrice);
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get a product by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Product retrieved successfully',
  })
  public getProductById(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.getOneProductBy(id);
  }

  @Put('/:id')
  @ApiOperation({ summary: 'Update a product by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Product updated successfully',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  public updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductDto,
  ) {
    return this.productsService.update(id, body);
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete a product by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Product deleted successfully',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  public deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.delete(id);
  }
}
