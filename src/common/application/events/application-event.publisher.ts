import { ApplicationEvent } from './application-event.interface';

export abstract class ApplicationEventPublisher<
  TEvent extends ApplicationEvent = ApplicationEvent,
> {
  abstract publish(event: TEvent): Promise<void>;
}
