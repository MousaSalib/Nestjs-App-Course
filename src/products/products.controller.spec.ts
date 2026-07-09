import { PayloadType } from '../utils/types';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { UserType } from '../utils/enums';
import { CreateProductDto } from './dtos/create-product.dto';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { NotFoundException } from '@nestjs/common';
import { UpdateProductDto } from './dtos/update-product.dto';
type ProductTestType = { id: number; title: string; price: number };

describe('ProductsController', () => {
  let productsController: ProductsController;
  let productsService: ProductsService;
  const currentUser: PayloadType = { id: 1, userType: UserType.ADMIN };
  const createProductDto: CreateProductDto = {
    title: 'book',
    description: 'about this book',
    price: 10,
  };

  let products: ProductTestType[];
  beforeEach(async () => {
    products = [
      { id: 1, title: 'book', price: 20 },
      { id: 2, title: 'pen', price: 10 },
      { id: 3, title: 'pencil', price: 5 },
      { id: 4, title: 'sharpener', price: 7 },
    ];
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        { provide: ConfigService, useValue: {} },
        { provide: UsersService, useValue: {} },
        { provide: JwtService, useValue: {} },
        {
          provide: ProductsService,
          useValue: {
            createProduct: jest.fn((dto: CreateProductDto, userId: number) =>
              Promise.resolve({
                message: 'Product created successfully',
                product: {
                  id: 1,
                  ...dto,
                },
              }),
            ),
            getProducts: jest.fn(
              (title: string, minPrice?: number, maxPrice?: number) => {
                if (title)
                  return Promise.resolve(
                    products.filter((p) => p.title === title),
                  );
                if (minPrice && maxPrice)
                  return Promise.resolve(
                    products.filter(
                      (p) => p.price >= minPrice && p.price <= maxPrice,
                    ),
                  );
                return Promise.resolve(products);
              },
            ),
            getOneProductBy: jest.fn((id: number) => {
              const product = products.find((p) => p.id === id);
              if (!product) throw new NotFoundException('product not found');
              return Promise.resolve({
                message: 'Product retrieved successfully',
                product,
              });
            }),
            update: jest.fn((productId: number, dto: UpdateProductDto) =>
              Promise.resolve({
                message: 'Product updated successfully',
                product: {
                  id: productId,
                  ...dto,
                },
              }),
            ),
            delete: jest.fn((productId: number) => true),
          },
        },
      ],
    }).compile();

    productsController = module.get<ProductsController>(ProductsController);
    productsService = module.get<ProductsService>(ProductsService);
  });

  it('should productsController be defined', () => {
    expect(productsController).toBeDefined();
  });

  it('should productsService be defined', () => {
    expect(productsService).toBeDefined();
  });

  /**
   * Create new product
   */
  describe('createNewProduct()', () => {
    it('should call "createProduct" method in productsService', async () => {
      await productsController.createNewProduct(createProductDto, currentUser);
      expect(productsService.createProduct).toHaveBeenCalled();
      expect(productsService.createProduct).toHaveBeenCalledTimes(1);
      expect(productsService.createProduct).toHaveBeenCalledWith(
        createProductDto,
        currentUser.id,
      );
    });

    it('should return a new product with the given data', async () => {
      const result = await productsController.createNewProduct(
        createProductDto,
        currentUser,
      );
      expect(result.product).toMatchObject(createProductDto);
      expect(result.product.id).toBe(1);
    });
  });

  /**
   * Get all products
   */
  describe('getAllProducts()', () => {
    it('it should call "getAllProducts" method in productsService', async () => {
      await productsController.getAllProducts();
      expect(productsService.getProducts).toHaveBeenCalled();
      expect(productsService.getProducts).toHaveBeenCalledTimes(1);
    });

    it('it should return all products if no arguments passed', async () => {
      const data = await productsController.getAllProducts();
      expect(data).toBe(products);
      expect(data).toHaveLength(4);
    });

    it('it should return products based on the title', async () => {
      const data = await productsController.getAllProducts('book');
      expect(data[0]).toMatchObject({ title: 'book' });
      expect(data).toHaveLength(1);
    });

    it('it should return products based on the price', async () => {
      const data = await productsController.getAllProducts(
        undefined,
        '5',
        '10',
      );
      expect(data).toHaveLength(3);
    });
  });

  /**
   * Get single product
   */
  describe('getProductById()', () => {
    it('it should call "getOneProductBy" method in productsService', async () => {
      await productsController.getProductById(2);
      expect(productsService.getOneProductBy).toHaveBeenCalled();
      expect(productsService.getOneProductBy).toHaveBeenCalledTimes(1);
      expect(productsService.getOneProductBy).toHaveBeenCalledWith(2);
    });

    it('it should return the product with the given id', async () => {
      const product = await productsController.getProductById(2);
      expect(product.product.id).toBe(2);
    });

    it('it should throw notFoundException if the product not found', async () => {
      expect.assertions(1);
      try {
        await productsController.getProductById(20);
      } catch (error) {
        expect(error).toMatchObject({ message: 'product not found' });
      }
    });
  });

  /**
   * Update product
   */
  describe('updateProduct()', () => {
    const title = 'Product updated';
    it('it should call "update" method in productsService', async () => {
      await productsController.updateProduct(2, { title });
      expect(productsService.update).toHaveBeenCalled();
      expect(productsService.update).toHaveBeenCalledTimes(1);
      expect(productsService.update).toHaveBeenCalledWith(2, { title });
    });

    it('it the updated product', async () => {
      const result = await productsController.updateProduct(2, { title });
      expect(result.product.title).toBe(title);
      expect(result.product.id).toBe(2);
    });
  });

  /**
   * Delete product
   */
  describe('deleteProduct()', () => {
    it('it should call "delete" method in productsService', async () => {
      await productsController.deleteProduct(2);
      expect(productsService.delete).toHaveBeenCalled();
      expect(productsService.delete).toHaveBeenCalledTimes(1);
    });
  });
});

