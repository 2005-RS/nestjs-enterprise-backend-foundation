import { ApplicationEventPublisher } from '../../../../common/application/events/application-event.publisher';
import { AuthenticationEvent } from './authentication-event.interface';

export abstract class AuthenticationEventPublisher extends ApplicationEventPublisher<AuthenticationEvent> {}
