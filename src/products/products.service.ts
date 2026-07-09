import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProductDto } from '../products/dtos/create-product.dto';
import { UpdateProductDto } from '../products/dtos/update-product.dto';
import { Product } from '../products/product.entity';
import { UsersService } from '../users/users.service';
import { Between, Like, Repository } from 'typeorm';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    private readonly usersService: UsersService,
  ) {}

  /**
   *
   * @param dto
   * @param userId
   * @returns New Product
   */
  public async createProduct(dto: CreateProductDto, userId: number) {
    const user = await this.usersService.getUserProfile(userId);
    const newProduct = this.productsRepository.create({
      ...dto,
      title: dto.title.toLowerCase(),
      user,
    });
    const savedProduct = await this.productsRepository.save(newProduct);
    return { message: 'Product created successfully', product: savedProduct };
  }

  /**
   *
   * @param title
   * @param minPrice
   * @param maxPrice
   * @returns
   */
  public async getProducts(title?: string, minPrice?: string, maxPrice?: string) {
    const filters = {
      ...(title ? { title: Like(`%${title.toLowerCase()}%`) } : {}),
      ...(minPrice && maxPrice
        ? { price: Between(parseInt(minPrice), parseInt(maxPrice)) }
        : {}),
    };
    const products = await this.productsRepository.find({ where: filters });
    return { message: 'Products retrieved successfully', products };
  }

  /**
   *
   * @param id
   * @returns Single Product
   */
  public async getOneProductBy(id: number) {
    const product = await this.productsRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return { message: 'Product retrieved successfully', product };
  }

  /**
   *
   * @param id
   * @param dto
   * @returns Success message and updated product
   */
  public async update(id: number, dto: UpdateProductDto) {
    const product = await this.getOneProductBy(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    product.product.title = dto.title ?? product.product.title;
    product.product.description =
      dto.description ?? product.product.description;
    product.product.price = dto.price ?? product.product.price;

    const updatedProduct = await this.productsRepository.save(product.product);
    return {
      message: 'Product updated successfully',
      product: updatedProduct,
    };
  }

  /**
   *
   * @param id
   * @returns Success message
   */
  public async delete(id: number) {
    const product = await this.getOneProductBy(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productsRepository.remove(product.product);
    return { message: 'Product deleted successfully' };
  }
}
