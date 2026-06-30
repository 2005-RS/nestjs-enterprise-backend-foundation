import { ApplicationEventPublisher } from '../../../../common/application/events/application-event.publisher';
import { UserManagementEvent } from './user-management-event.interface';

export abstract class UserManagementEventPublisher extends ApplicationEventPublisher<UserManagementEvent> {}
