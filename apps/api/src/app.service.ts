import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { Intelbras8820i } from '@syntor-isp/intelbras-8820i';
import { AppHealthResponseDto } from './dtos/app-health-response.dto';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  health(): AppHealthResponseDto {
    this.logger.log('Health check performed.');
    const response = new AppHealthResponseDto({ status: 'ok' });
    return response;
  }

  async test() {
    this.logger.log('Test method called.');

    const olt = new Intelbras8820i({
      ip: '45.7.119.38',
      port: 5034,
      user: 'admin',
      password: '10l15p130A@',
      protocol: 'telnet',
      timeout: 10000,
    });

    await olt
      .connect()
      .then(() => this.logger.log('Connected'))
      .catch(() => {
        this.logger.error('Connection failed');
        throw new HttpException(
          'Falha na conexão com a OLT',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      });

    const data = await olt
      .getStatusByGponOnu({ gpon: 2, onu: 3 })
      .then((status) => status)
      .catch(() => {
        this.logger.error('Failed to get status');
        throw new HttpException(
          'Falha ao obter o status da OLT',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      })
      .finally(async () => await olt.disconnect());

    this.logger.debug(data);

    return data;
  }
}
