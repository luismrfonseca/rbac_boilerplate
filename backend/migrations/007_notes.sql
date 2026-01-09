CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  author_id UUID NOT NULL,

  title VARCHAR(255),
  content TEXT NOT NULL,

  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,

  is_private BOOLEAN NOT NULL DEFAULT false,

  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now(),
  deleted_at TIMESTAMP NULL,

  CONSTRAINT fk_notes_org
    FOREIGN KEY (organization_id)
    REFERENCES organizations(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_notes_author
    FOREIGN KEY (author_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_notes_org ON notes (organization_id);
CREATE INDEX idx_notes_entity ON notes (entity_type, entity_id);
CREATE INDEX idx_notes_not_deleted ON notes (organization_id)
  WHERE deleted_at IS NULL;
