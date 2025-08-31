import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { plainToInstance } from 'class-transformer';
import {
  CallHandler,
  ExecutionContext,
  NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { UserDto } from '../users/dto/user.dto';

interface ClassConstructor {
  new (...args: any[]): {};
}

// custom decorator
export function Serialize(dto: ClassConstructor) {
  return UseInterceptors(new SerializeInterceptor(UserDto));
}

export class SerializeInterceptor implements NestInterceptor {
  constructor(private dto: any) {}

  intercept(context: ExecutionContext, handler: CallHandler): Observable<any> {
    // run something before a reuest get handled by request handler
    // console.log('iam running before handler', 'context');

    // run code after handler
    return handler.handle().pipe(
      map((data: any) => {
        // run something before response sent out
        // console.log('iam nning before response is sent out', 'data');
        return plainToInstance(this.dto, data, {
          excludeExtraneousValues: true,
        });
      }),
    );
  }
}
