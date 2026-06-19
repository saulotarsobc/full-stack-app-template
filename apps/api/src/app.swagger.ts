import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { AppHealthResponseDto } from './dtos/app-health-response.dto';

export class AppSwagger {
  static readonly tag = 'App';

  health() {
    return applyDecorators(
      ApiOperation({
        summary: 'Checagem de saúde',
        description:
          'Verifica se o serviço está saudável e retorna informações sobre o estado do serviço.',
      }),
      ApiOkResponse({
        description: 'O serviço está saudável.',
        type: AppHealthResponseDto,
      }),
    );
  }
}
