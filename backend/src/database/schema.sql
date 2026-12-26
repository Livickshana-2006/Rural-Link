CREATE TABLE IF NOT EXISTS users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 role ENUM('worker','employer','admin') NOT NULL, phone VARCHAR(30) DEFAULT '',
 is_active TINYINT(1) NOT NULL DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_users_role(role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS workers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 full_name VARCHAR(120) DEFAULT '', phone VARCHAR(30) DEFAULT '', village VARCHAR(120) DEFAULT '',
 district VARCHAR(120) DEFAULT '', state VARCHAR(120) DEFAULT '', location VARCHAR(180) DEFAULT '',
 education VARCHAR(100) DEFAULT '', skills JSON, experience_years DECIMAL(4,1) DEFAULT 0,
 availability ENUM('available','employed','seeking_part_time') DEFAULT 'available',
 preferred_work VARCHAR(120) DEFAULT '', languages JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_workers_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_workers_district(district), INDEX idx_workers_availability(availability)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS employers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 organization_name VARCHAR(150) NOT NULL, industry VARCHAR(100) DEFAULT '',
 address VARCHAR(255) DEFAULT '', verified TINYINT(1) DEFAULT 0,
 CONSTRAINT fk_employers_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS jobs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, employer_id BIGINT UNSIGNED NOT NULL,
 title VARCHAR(150) NOT NULL, description TEXT NOT NULL, location VARCHAR(180) NOT NULL,
 district VARCHAR(120) DEFAULT '', job_type ENUM('Full-time','Part-time','Contract','Daily wage','Apprenticeship') DEFAULT 'Full-time',
 salary_min DECIMAL(10,2) DEFAULT 0, salary_max DECIMAL(10,2) DEFAULT 0,
 min_experience DECIMAL(4,1) DEFAULT 0, education VARCHAR(100) DEFAULT 'Any',
 skills JSON, vacancies INT DEFAULT 1, status ENUM('open','closed') DEFAULT 'open',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_jobs_employer FOREIGN KEY(employer_id) REFERENCES employers(id) ON DELETE CASCADE,
 INDEX idx_jobs_status_location(status,location), INDEX idx_jobs_created(created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS applications (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, job_id BIGINT UNSIGNED NOT NULL,
 worker_id BIGINT UNSIGNED NOT NULL, status ENUM('submitted','reviewing','shortlisted','rejected','hired') DEFAULT 'submitted',
 cover_note TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_application(job_id,worker_id),
 CONSTRAINT fk_apps_job FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE,
 CONSTRAINT fk_apps_worker FOREIGN KEY(worker_id) REFERENCES workers(id) ON DELETE CASCADE,
 INDEX idx_apps_status(status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS notifications (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 message VARCHAR(500) NOT NULL, is_read TINYINT(1) DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_notifications_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS offline_sync_records (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, client_id VARCHAR(100) NOT NULL UNIQUE,
 user_id BIGINT UNSIGNED NOT NULL, synced_by BIGINT UNSIGNED NOT NULL,
 synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_sync_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_sync_admin FOREIGN KEY(synced_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, actor_id BIGINT UNSIGNED NULL,
 action VARCHAR(100) NOT NULL, entity_type VARCHAR(80), entity_id BIGINT UNSIGNED,
 details JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_audit_actor FOREIGN KEY(actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ==========================================
-- RURALLINK PERSONALIZED LEARNING SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS learning_paths (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    worker_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT,
    target_skill VARCHAR(150) NOT NULL,
    current_level ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
    target_level ENUM('beginner','intermediate','advanced') DEFAULT 'intermediate',
    status ENUM('recommended','active','completed','paused') DEFAULT 'recommended',
    ai_generated TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_learning_path_worker
        FOREIGN KEY(worker_id) REFERENCES workers(id) ON DELETE CASCADE,
    INDEX idx_learning_path_worker(worker_id),
    INDEX idx_learning_path_status(status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS learning_modules (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    path_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT,
    content_type ENUM('lesson','video','article','quiz','practical') DEFAULT 'lesson',
    resource_url VARCHAR(2048),
    difficulty ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
    estimated_minutes INT UNSIGNED DEFAULT 30,
    sequence_number INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_learning_module_path
        FOREIGN KEY(path_id) REFERENCES learning_paths(id) ON DELETE CASCADE,
    UNIQUE KEY uq_learning_module_sequence(path_id,sequence_number),
    INDEX idx_learning_module_path(path_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS learning_progress (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    module_id BIGINT UNSIGNED NOT NULL,
    worker_id BIGINT UNSIGNED NOT NULL,
    status ENUM('not_started','in_progress','completed') DEFAULT 'not_started',
    assessment_score DECIMAL(5,2) NULL,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_learning_progress_module
        FOREIGN KEY(module_id) REFERENCES learning_modules(id) ON DELETE CASCADE,
    CONSTRAINT fk_learning_progress_worker
        FOREIGN KEY(worker_id) REFERENCES workers(id) ON DELETE CASCADE,
    UNIQUE KEY uq_learning_progress(module_id,worker_id),
    INDEX idx_learning_progress_worker(worker_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

