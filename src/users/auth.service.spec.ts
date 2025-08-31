import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let fakeUserService: Partial<UsersService>;

  beforeEach(async () => {
    const usersdb: User[] = [];

    // create a fake users service
    fakeUserService = {
      find: (email: string) => {
        const users = usersdb.filter((user) => user.email === email);
        return Promise.resolve(users as User[]);
      },
      create: (email: string, password: string) => {
        const user = {
          id: Math.floor(Math.random() * 999999),
          email,
          password,
        } as User;
        usersdb.push(user);
        return Promise.resolve(user);
      },
    }; // only create and find is needed in the auth service

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService, // if anyone asks for this (UsersService)
          useValue: fakeUserService, // give them this instead
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('can create an instance of auth service', async () => {
    expect(service).toBeDefined();
  });

  it('creates a new user with salt and hashed pass', async () => {
    const user = await service.signup('test@test.com', 'test1234');
    const [salt, hash] = user.password.split('.');
    console.group(user);
    expect(user.password).not.toEqual('test1234');
    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

  it('throws an error if user signs up with email that is in use', async () => {
    await service.signup('asdf@asdf.com', 'asdf');
    await expect(service.signup('asdf@asdf.com', 'asdf')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws if signin is called with an unused email', async () => {
    await expect(
      service.signin('asdflkj@asdlfkj.com', 'passdflkj'),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws if an invalid password is provided', async () => {
    fakeUserService.find = () =>
      Promise.resolve([
        { email: 'asdf@asdf.com', password: 'laskdjf' } as User,
      ]);
    await expect(
      service.signin('laskdjf@alskdfj.com', 'passowrd'),
    ).rejects.toThrow(BadRequestException);
  });

  it('returns a user if correct password is provided', async () => {
    await service.signup('asdf@asdf.com', 'test1234');
    const user = await service.signin('asdf@asdf.com', 'test1234');
    expect(user).toBeDefined();
    console.log(user);
  });
});
