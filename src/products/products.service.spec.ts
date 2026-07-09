import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from '../products/product.entity';
import { ProductsService } from '../products/products.service';
import { UsersService } from '../users/users.service';
import { Repository } from 'typeorm';
import { CreateProductDto } from 'src/products/dtos/create-product.dto';
type ProductTestType = { id: number; title: string; price: number };
type Options = {
  where: { title?: string; minPrice: string; maxPrice?: string };
};
type FindOneParam = {
  id: number;
};

describe('productsService', () => {
  let productsService: ProductsService;
  let productsRepository: Repository<Product>;
  const REPOSITORY_TOKEN = getRepositoryToken(Product);
  const createProductDto: CreateProductDto = {
    title: 'product',
    description: 'This is a test product',
    price: 100,
  };

  let products: ProductTestType[];

  beforeEach(async () => {
    products = [
      { id: 1, title: 'p1', price: 10 },
      { id: 2, title: 'p2', price: 10 },
      { id: 3, title: 'p3', price: 10 },
      { id: 4, title: 'p4', price: 10 },
    ];
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: UsersService,
          useValue: {
            getUserProfile: jest.fn((userId: number) =>
              Promise.resolve({ id: userId }),
            ),
          },
        },
        {
          provide: REPOSITORY_TOKEN,
          useValue: {
            create: jest.fn((dto: CreateProductDto) => dto),
            save: jest.fn((dto: CreateProductDto) =>
              Promise.resolve({ ...dto, id: 10 }),
            ),
            find: jest.fn((options?: Options) => {
              if (options?.where.title)
                return Promise.resolve([products[0], products[1]]);
              return Promise.resolve(products);
            }),
            findOneBy: jest.fn((param: FindOneParam) =>
              Promise.resolve(products.find((p) => p.id === param.id)),
            ),
            remove: jest.fn((product: Product) => {
              const index = products.indexOf(product);
              if (index !== -1)
                return Promise.resolve(products.splice(index, 1));
            }),
          },
        },
      ],
    }).compile();

    productsService = module.get<ProductsService>(ProductsService);
    productsRepository = module.get<Repository<Product>>(REPOSITORY_TOKEN);
  });

  it('should be product service be defined', () => {
    expect(productsService).toBeDefined();
  });

  it('should be product repository be defined', () => {
    expect(productsRepository).toBeDefined();
  });

  /**
   * Create new product test
   */
  describe('createProduct()', () => {
    it('should call a "create" method at the product repository', async () => {
      await productsService.createProduct(createProductDto, 1);
      expect(productsRepository.create).toHaveBeenCalled();
      expect(productsRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should call a "save" method at the product repository', async () => {
      await productsService.createProduct(createProductDto, 1);
      expect(productsRepository.save).toHaveBeenCalled();
      expect(productsRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should create a new product', async () => {
      const result = await productsService.createProduct(createProductDto, 1);
      expect(result).toBeDefined();
      expect(result.product.title).toBe('product');
      expect(result.product.id).toBe(10);
    });
  });

  /**
   * Get all products test
   */
  describe('getProducts()', () => {
    it('should call "find" method in product repository', async () => {
      await productsService.getProducts();
      expect(productsRepository.find).toHaveBeenCalled();
      expect(productsRepository.find).toHaveBeenCalledTimes(1);
    });

    it('should return 2 products if an argument passed', async () => {
      const data = await productsService.getProducts('book');
      expect(data.products).toHaveLength(2);
    });

    it('should return all products if no argument passed', async () => {
      const data = await productsService.getProducts();
      expect(data.products).toHaveLength(4);
      expect(data.products).toBe(products);
    });
  });

  /**
   * Get single product by id
   */
  describe('getOneProductBy()', () => {
    it('should call "findOneBy" method in product repository', async () => {
      await productsService.getOneProductBy(1);
      expect(productsRepository.findOneBy).toHaveBeenCalled();
      expect(productsRepository.findOneBy).toHaveBeenCalledTimes(1);
    });

    it('should return a product with the given id', async () => {
      const result = await productsService.getOneProductBy(1);
      expect(result.product).toMatchObject(products[0]);
    });

    it('should throw NotFoundException if product was not found', async () => {
      expect.assertions(1);
      try {
        await productsService.getOneProductBy(20);
      } catch (error) {
        expect(error).toMatchObject({ message: 'Product not found' });
      }
    });
  });

  /**
   * Update product
   */
  describe('update()', () => {
    const title = 'product updated';

    it('should call "save" method in product repository and update the product', async () => {
      const result = await productsService.update(1, { title });
      expect(productsRepository.save).toHaveBeenCalled();
      expect(productsRepository.save).toHaveBeenCalledTimes(1);
      expect(result.product.title).toBe(title);
    });

    it('should throw NotFoundException if product was not found', async () => {
      expect.assertions(1);
      try {
        await productsService.update(20, { title });
      } catch (error) {
        expect(error).toMatchObject({ message: 'Product not found' });
      }
    });
  });

  /**
   * Delete product
   */
  describe('delete()', () => {
    it('should call "remove" method in products repository', async () => {
      await productsService.delete(1);
      expect(productsRepository.remove).toHaveBeenCalled();
      expect(productsRepository.remove).toHaveBeenCalledTimes(1);
    });

    it('should remove the product and return the success message', async () => {
      const result = await productsService.delete(1);
      expect(result).toMatchObject({ message: 'Product deleted successfully' });
    });

    it('should throw NotFoundException if product was not found', async () => {
      expect.assertions(1);
      try {
        await productsService.delete(20);
      } catch (error) {
        expect(error).toMatchObject({ message: 'Product not found' });
      }
    });
  });
});
