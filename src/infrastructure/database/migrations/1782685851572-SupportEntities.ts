import { MigrationInterface, QueryRunner } from "typeorm";

export class SupportEntities1782685851572 implements MigrationInterface {
    name = 'SupportEntities1782685851572'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`refresh_tokens\` (\`id\` varchar(36) NOT NULL, \`created_at\` timestamp(0) NOT NULL DEFAULT CURRENT_TIMESTAMP, \`updated_at\` timestamp(0) NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, \`user_id\` varchar(36) NOT NULL, \`family_id\` char(36) NOT NULL, \`token_hash\` char(64) NOT NULL, \`expires_at\` datetime NOT NULL, \`last_used_at\` datetime NULL, \`revoked_at\` datetime NULL, \`replaced_by_token_id\` varchar(36) NULL, \`issued_ip\` varchar(45) NULL, \`issued_user_agent\` varchar(500) NULL, \`revoked_ip\` varchar(45) NULL, \`revoked_user_agent\` varchar(500) NULL, \`revoked_reason\` varchar(255) NULL, INDEX \`idx_refresh_tokens_revoked_at\` (\`revoked_at\`), INDEX \`idx_refresh_tokens_expires_at\` (\`expires_at\`), INDEX \`idx_refresh_tokens_family_id\` (\`family_id\`), INDEX \`idx_refresh_tokens_user_id\` (\`user_id\`), UNIQUE INDEX \`uq_refresh_tokens_token_hash\` (\`token_hash\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`audit_logs\` (\`id\` varchar(36) NOT NULL, \`created_at\` timestamp(0) NOT NULL DEFAULT CURRENT_TIMESTAMP, \`updated_at\` timestamp(0) NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, \`actor_user_id\` varchar(36) NULL, \`event_name\` varchar(150) NOT NULL, \`resource_type\` varchar(100) NOT NULL, \`resource_id\` varchar(100) NULL, \`outcome\` varchar(50) NOT NULL, \`source\` varchar(120) NULL, \`request_id\` varchar(100) NULL, \`correlation_id\` varchar(100) NULL, \`ip_address\` varchar(45) NULL, \`user_agent\` varchar(500) NULL, \`metadata\` json NULL, \`occurred_at\` datetime NOT NULL, INDEX \`idx_audit_logs_resource_type_resource_id\` (\`resource_type\`, \`resource_id\`), INDEX \`idx_audit_logs_occurred_at\` (\`occurred_at\`), INDEX \`idx_audit_logs_correlation_id\` (\`correlation_id\`), INDEX \`idx_audit_logs_request_id\` (\`request_id\`), INDEX \`idx_audit_logs_event_name\` (\`event_name\`), INDEX \`idx_audit_logs_actor_user_id\` (\`actor_user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_3ddc983c5f7bcf132fd8732c3f4\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_2df65cc5ccbeba13c4e1748ff85\` FOREIGN KEY (\`replaced_by_token_id\`) REFERENCES \`refresh_tokens\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`audit_logs\` ADD CONSTRAINT \`FK_f160d97a931844109de9d04228f\` FOREIGN KEY (\`actor_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`audit_logs\` DROP FOREIGN KEY \`FK_f160d97a931844109de9d04228f\``);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_2df65cc5ccbeba13c4e1748ff85\``);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_3ddc983c5f7bcf132fd8732c3f4\``);
        await queryRunner.query(`DROP INDEX \`idx_audit_logs_actor_user_id\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`idx_audit_logs_event_name\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`idx_audit_logs_request_id\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`idx_audit_logs_correlation_id\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`idx_audit_logs_occurred_at\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`idx_audit_logs_resource_type_resource_id\` ON \`audit_logs\``);
        await queryRunner.query(`DROP TABLE \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`uq_refresh_tokens_token_hash\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`idx_refresh_tokens_user_id\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`idx_refresh_tokens_family_id\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`idx_refresh_tokens_expires_at\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`idx_refresh_tokens_revoked_at\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP TABLE \`refresh_tokens\``);
    }

}
