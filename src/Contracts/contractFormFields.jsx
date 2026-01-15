    
export const ContractFormFields = ({ form, errors, onFieldChange }) => {
 const dateToYYYYMMDD = (d = new Date()) => {
  return d.toLocaleDateString("en-CA");
};

  return (
    <>
      <div className="form-row form-row-two">
        <div className="form-field">
          <label htmlFor="title">عنوان العقد *</label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={(e) => onFieldChange("title", e.target.value)}
            placeholder="مثال: عقد عمل"
          />
          {errors.title && (
            <div className="field-error">{errors.title}</div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="category">فئة العقد *</label>
          <select
            id="category"
            value={form.category}
            onChange={(e) => onFieldChange("category", e.target.value)}
          >
            <option value="">— اختر الفئة —</option>
            <option value="employment">عقد عمل</option>
            <option value="rental">عقد إيجار</option>
            <option value="sale">عقد بيع</option>
            <option value="other">عقد آخر</option>
          </select>
          {errors.category && (
            <div className="field-error">{errors.category}</div>
          )}
        </div>
      </div>

      <div className="form-row form-row-two">
        <div className="form-field">
          <label htmlFor="firstParticipent">
            الطرف الأول (طالب الخدمة) *
          </label>
          <input
            id="firstParticipent"
            type="text"
            value={form.firstParticipent}
            onChange={(e) => onFieldChange("firstParticipent", e.target.value)}
            placeholder="اسم الطرف الأول"
          />
          {errors.firstParticipent && (
            <div className="field-error">{errors.firstParticipent}</div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="secondParticipent">
            الطرف الثاني (مقدّم الخدمة) *
          </label>
          <input
            id="secondParticipent"
            type="text"
            value={form.secondParticipent}
            onChange={(e) => onFieldChange("secondParticipent", e.target.value)}
            placeholder="اسم الطرف الثاني"
          />
          {errors.secondParticipent && (
            <div className="field-error">{errors.secondParticipent}</div>
          )}
        </div>
      </div>

      <div className="form-row form-row-three">
        <div className="form-field">
          <label htmlFor="startDate">تاريخ البدء *</label>
          <input
            id="startDate"
            type="date"
            min={dateToYYYYMMDD(new Date())}
            value={form.startDate}
            onChange={(e) => onFieldChange("startDate", e.target.value)}
          />
          {errors.startDate && (
            <div className="field-error">{errors.startDate}</div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="duration">مدة العقد -بالأشهر- *</label>
          <input
            id="duration"
            type="number"
            min="1"
            placeholder="مثال: 6 أشهر"
            value={form.duration}
            onChange={(e) => onFieldChange("duration", e.target.value)}
          />
          {errors.duration && (
            <div className="field-error">{errors.duration}</div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="cost">قيمة العقد *</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              id="cost"
              type="number"
              placeholder="المبلغ"
              value={form.cost}
              onChange={(e) => onFieldChange("cost", e.target.value)}
            />
            <select
              value={form.currency}
              onChange={(e) => onFieldChange("currency", e.target.value)}
            >
              <option value="">اختر عملة</option>
              <option value="SYP">SYP</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          {errors.cost && <div className="field-error">{errors.cost}</div>}
          {errors.currency && (
            <div className="field-error">{errors.currency}</div>
          )}
        </div>
      </div>
    </>
  );
};