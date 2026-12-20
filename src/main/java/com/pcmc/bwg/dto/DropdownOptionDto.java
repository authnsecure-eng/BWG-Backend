package com.pcmc.bwg.dto;

public class DropdownOptionDto {
    private Long id;
    private String label;
    private String value;
    private String group;
    private String parentValue;
    private Long parentId;

    public DropdownOptionDto() {}

    public DropdownOptionDto(Long id, String label, String value, String group, String parentValue, Long parentId) {
        this.id = id;
        this.label = label;
        this.value = value;
        this.group = group;
        this.parentValue = parentValue;
        this.parentId = parentId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }

    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }

    public String getGroup() { return group; }
    public void setGroup(String group) { this.group = group; }

    public String getParentValue() { return parentValue; }
    public void setParentValue(String parentValue) { this.parentValue = parentValue; }

    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private String label;
        private String value;
        private String group;
        private String parentValue;
        private Long parentId;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder label(String label) { this.label = label; return this; }
        public Builder value(String value) { this.value = value; return this; }
        public Builder group(String group) { this.group = group; return this; }
        public Builder parentValue(String parentValue) { this.parentValue = parentValue; return this; }
        public Builder parentId(Long parentId) { this.parentId = parentId; return this; }

        public DropdownOptionDto build() {
            return new DropdownOptionDto(id, label, value, group, parentValue, parentId);
        }
    }
}
