import { ApplicationEventPublisher } from '../../../../common/application/events/application-event.publisher';
import { RoleManagementEvent } from './role-management-event.interface';

export abstract class RoleManagementEventPublisher extends ApplicationEventPublisher<RoleManagementEvent> {}
