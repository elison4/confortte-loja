
import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import { request, money, slugify } from '../../services/api';
import { AdminHeading, Field } from '../../components';

const novaVariante = () => ({
  key: `${Date.now()}-${Math.random()}`,
  tamanhoId: '',
  sku: '',
  estoque: '0',
});

const novaCor = () => ({
  key: `${Date.now()}-${Math.random()}`,
  corId: '',
  images: [],
  existingImages: [],
  variants: [novaVariante()],
});

const formularioInicial = {
  nome: '',
  descricao: '',
  preco: '',
  categoriaId: '',
  destaque: false,
  publico: 'UNISSEX',
  tipoVenda: 'UNIDADE',
  quantidadeMinima: '',
  precoKit: '',
  permiteMistura: true,
};

function Estoque({ products, categories, reload, notify }) {
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);

  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [showCategories, setShowCategories] = useState(false);

  const [form, setForm] = useState(formularioInicial);
  const [groups, setGroups] = useState([novaCor()]);
  const [removedImageIds, setRemovedImageIds] = useState([]);

  useEffect(() => {
    request('/produtos/cores').then(setColors).catch(() => {});
    request('/produtos/tamanhos').then(setSizes).catch(() => {});
  }, []);

  const update = (key, value) => {
    setForm(old => ({ ...old, [key]: value }));
  };

  const updateGroup = (key, changes) => {
    setGroups(old =>
      old.map(group =>
        group.key === key ? { ...group, ...changes } : group
      )
    );
  };

  const updateVariant = (groupKey, variantKey, changes) => {
    setGroups(old =>
      old.map(group =>
        group.key === groupKey
          ? {
              ...group,
              variants: group.variants.map(variant =>
                variant.key === variantKey
                  ? { ...variant, ...changes }
                  : variant
              ),
            }
          : group
      )
    );
  };

  const resetForm = () => {
    setForm(formularioInicial);
    setGroups([novaCor()]);
    setEditingProduct(null);
    setRemovedImageIds([]);
    setErr('');
    setShow(false);
    setNewColor('');
    setNewSize('');
    setNewCategory('');
  };

  const openNewProduct = () => {
    resetForm();
    setShow(true);
  };

  const openEditProduct = product => {
    const productGroups = new Map();

    (product.variantes || []).filter(variant => variant.ativo !== false).forEach(variant => {
      const colorId = String(variant.corId);

      if (!productGroups.has(colorId)) {
        productGroups.set(colorId, {
          key: `cor-${colorId}`,
          corId: colorId,
          images: [],
          existingImages: [],
          variants: [],
        });
      }

      productGroups.get(colorId).variants.push({
        key: `variante-${variant.id}`,
        id: variant.id,
        tamanhoId: String(variant.tamanhoId),
        sku: variant.sku,
        estoque: String(variant.estoque),
      });
    });

    (product.imagens || []).forEach(image => {
      if (image.corId) {
        const colorId = String(image.corId);

        if (!productGroups.has(colorId)) {
          productGroups.set(colorId, {
            key: `cor-${colorId}`,
            corId: colorId,
            images: [],
            existingImages: [],
            variants: [],
          });
        }

        productGroups.get(colorId).existingImages.push(image);
      }
    });

    const loadedGroups = Array.from(productGroups.values());

    setForm({
      nome: product.nome || '',
      descricao: product.descricao || '',
      preco: String(product.preco ?? ''),
      categoriaId: String(product.categoriaId ?? ''),
      destaque: Boolean(product.destaque),
      publico: product.publico || 'UNISSEX',
      tipoVenda: product.tipoVenda || 'UNIDADE',
      quantidadeMinima: String(product.quantidadeMinima ?? ''),
      precoKit: String(product.precoKit ?? ''),
      permiteMistura: product.permiteMistura ?? true,
    });

    setGroups(loadedGroups.length ? loadedGroups : [novaCor()]);
    setRemovedImageIds([]);
    setEditingProduct(product);
    setErr('');
    setShow(true);
  };

  const addCategory = async () => {
    const nome = newCategory.trim();

    if (!nome) {
      setErr('Informe o nome da categoria.');
      return;
    }

    try {
      setErr('');

      const category = await request('/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          slug: slugify(nome),
          ativa: true,
        }),
      });

      setNewCategory('');
      update('categoriaId', String(category.id));

      await reload();
      notify?.('Categoria cadastrada com sucesso.');
    } catch (e) {
      setErr(e.message);
    }
  };

  const deleteCategory = async category => {
    if (!window.confirm(`Deseja excluir a categoria "${category.nome}"?`)) {
      return;
    }

    try {
      setErr('');

      await request(`/categorias/${category.id}`, {
        method: 'DELETE',
      });

      if (String(form.categoriaId) === String(category.id)) {
        update('categoriaId', '');
      }

      await reload();
      notify?.('Categoria excluída com sucesso.');
    } catch (e) {
      setErr(e.message);
    }
  };

  const addColor = async () => {
    const nome = newColor.trim();
    if (!nome) return;

    try {
      const color = await request('/produtos/cores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome }),
      });

      setColors(old => [...old.filter(c => c.id !== color.id), color]);
      setNewColor('');
      notify?.('Cor cadastrada.');
    } catch (e) {
      setErr(e.message);
    }
  };

  const addSize = async () => {
    const nome = newSize.trim();
    if (!nome) return;

    try {
      const size = await request('/produtos/tamanhos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome }),
      });

      setSizes(old => [...old.filter(t => t.id !== size.id), size]);
      setNewSize('');
      notify?.('Tamanho cadastrado.');
    } catch (e) {
      setErr(e.message);
    }
  };

  const saveProduct = async e => {
    e.preventDefault();
    setSaving(true);
    setErr('');

    try {
      if (!groups.length) {
        throw new Error('Adicione pelo menos uma cor ao produto.');
      }

      for (const group of groups) {
        if (!group.corId) {
          throw new Error('Selecione uma cor em todos os grupos.');
        }

        if (!group.variants.length && !editingProduct) {
          throw new Error('Adicione pelo menos um tamanho para cada cor.');
        }

        for (const variant of group.variants) {
          if (!variant.tamanhoId || !variant.sku.trim()) {
            throw new Error('Informe o tamanho e o SKU de todas as variantes.');
          }

          if (Number(variant.estoque) < 0) {
            throw new Error('O estoque não pode ser negativo.');
          }
        }
      }

      if (
        form.tipoVenda === 'KIT' &&
        (
          !form.quantidadeMinima ||
          Number(form.quantidadeMinima) <= 0 ||
          !form.precoKit ||
          Number(form.precoKit) <= 0
        )
      ) {
        throw new Error('Informe a quantidade mínima e o preço do kit.');
      }

      const dadosProduto = {
        nome: form.nome,
        slug: slugify(form.nome),
        descricao: form.descricao,
        preco: Number(form.preco),
        categoriaId: Number(form.categoriaId),
        destaque: form.destaque,
        publico: form.publico,
        tipoVenda: form.tipoVenda,
        quantidadeMinima:
          form.tipoVenda === 'KIT'
            ? Number(form.quantidadeMinima)
            : null,
        precoKit:
          form.tipoVenda === 'KIT'
            ? Number(form.precoKit)
            : null,
        permiteMistura: form.permiteMistura,
      };

      let product;

      if (editingProduct) {
        product = await request(`/produtos/${editingProduct.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dadosProduto),
        });
      } else {
        product = await request('/produtos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...dadosProduto,
            ativo: true,
          }),
        });
      }

      const variantesMantidas = new Set();

      for (const group of groups) {
        for (const variant of group.variants) {
          const dadosVariante = {
            corId: Number(group.corId),
            tamanhoId: Number(variant.tamanhoId),
            sku: variant.sku.trim(),
            estoque: Number(variant.estoque),
          };

          if (variant.id) {
            variantesMantidas.add(Number(variant.id));

            await request(
              `/produtos/${product.id}/variantes/${variant.id}`,
              {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dadosVariante),
              }
            );
          } else {
            await request(`/produtos/${product.id}/variantes`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(dadosVariante),
            });
          }
        }

        // Atualiza a cor das fotos existentes que permaneceram no grupo.
        for (const image of group.existingImages) {
          if (removedImageIds.includes(image.id)) continue;

          if (Number(image.corId) !== Number(group.corId)) {
            await request(
              `/produtos/${product.id}/imagens/${image.id}`,
              {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ corId: Number(group.corId) }),
              }
            );
          }
        }

        // Acrescenta as novas fotos sem apagar as antigas.
        for (const file of group.images) {
          const data = new FormData();
          data.append('arquivo', file);

          await request(
            `/produtos/${product.id}/imagens/upload?corId=${group.corId}`,
            {
              method: 'POST',
              body: data,
            }
          );
        }
      }

      // Desativa variantes antigas que foram removidas do formulário.
      if (editingProduct) {
        const variantesAntigas = (editingProduct.variantes || [])
          .filter(variant => variant.ativo !== false);

        for (const variant of variantesAntigas) {
          if (!variantesMantidas.has(Number(variant.id))) {
            await request(
              `/produtos/${product.id}/variantes/${variant.id}`,
              { method: 'DELETE' }
            );
          }
        }
      }

      // Remove somente as fotos que foram marcadas explicitamente.
      for (const imageId of removedImageIds) {
        await request(
          `/produtos/${product.id}/imagens/${imageId}`,
          { method: 'DELETE' }
        );
      }

      notify?.(
        editingProduct
          ? 'Produto atualizado com sucesso.'
          : 'Produto cadastrado com sucesso.'
      );

      resetForm();
      await reload();
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async product => {
    if (!window.confirm(`Deseja excluir o produto "${product.nome}"?`)) return;

    try {
      await request(`/produtos/${product.id}`, { method: 'DELETE' });
      notify?.('Produto excluído com sucesso.');
      await reload();
    } catch (e) {
      notify?.(e.message);
    }
  };

  const setStock = async (product, variant, value) => {
    try {
      await request(
        `/produtos/${product.id}/variantes/${variant.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estoque: Number(value) }),
        }
      );

      notify?.('Estoque atualizado.');
      await reload();
    } catch (e) {
      notify?.(e.message);
    }
  };

  return (
    <>
      <AdminHeading
        title="Estoque e produtos"
        subtitle="Cadastre e edite produtos, cores, fotos, tamanhos e estoques."
      />

      <div className="admin-toolbar">
        <span>{products.length} produto(s)</span>

        <button
          className="button button-red"
          type="button"
          onClick={show ? resetForm : openNewProduct}
        >
          {show ? <X size={17} /> : <Plus size={17} />}
          {show ? 'Fechar formulário' : 'Novo produto'}
        </button>
      </div>

      {show && (
        <form className="admin-panel product-form" onSubmit={saveProduct}>
          <h2>{editingProduct ? 'Editar produto' : 'Cadastrar produto'}</h2>

          <div className="form-grid">
            <Field
              label="Nome do produto"
              required
              value={form.nome}
              onChange={v => update('nome', v)}
            />

            <Field
              label="Preço unitário (R$)"
              type="number"
              required
              value={form.preco}
              onChange={v => update('preco', v)}
            />

            <label className="field">
              <span>Categoria *</span>
              <select
                required
                value={form.categoriaId}
                onChange={e => update('categoriaId', e.target.value)}
              >
                <option value="">Selecione</option>
                {categories.filter(c => c.ativa).map(category => (
                  <option key={category.id} value={category.id}>
                    {category.nome}
                  </option>
                ))}
              </select>
            </label>

             <div style={{ gridColumn: '1 / -1', marginTop: -8 }}>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setShowCategories(value => !value)}
              >
                {showCategories
                  ? 'Fechar gerenciamento de categorias'
                  : 'Gerenciar categorias'}
              </button>

              {showCategories && (
                <div className="admin-panel" style={{ marginTop: 12 }}>
                  <h3>Gerenciar categorias</h3>

                  <div className="stock-edit">
                    <input
                      value={newCategory}
                      maxLength={100}
                      placeholder="Nome da nova categoria"
                      onChange={e => setNewCategory(e.target.value)}
                    />

                    <button
                      type="button"
                      className="button button-outline"
                      onClick={addCategory}
                    >
                      <Plus size={15} /> Adicionar categoria
                    </button>
                  </div>

                  <div style={{ marginTop: 12 }}>
                    {categories.map(category => (
                      <div
                        key={category.id}
                        className="stock-edit"
                        style={{ marginBottom: 8 }}
                      >
                        <span>
                          {category.nome}
                          {!category.ativa ? ' (inativa)' : ''}
                        </span>

                        <button
                          type="button"
                          className="button button-outline"
                          onClick={() => deleteCategory(category)}
                        >
                          <Trash2 size={14} /> Excluir
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <label className="field">
              <span>Público</span>
              <select
                value={form.publico}
                onChange={e => update('publico', e.target.value)}
              >
                <option value="FEMININO">Feminino</option>
                <option value="MASCULINO">Masculino</option>
                <option value="UNISSEX">Unissex</option>
              </select>
            </label>

            <label className="field">
              <span>Descrição</span>
              <textarea
                value={form.descricao}
                onChange={e => update('descricao', e.target.value)}
              />
            </label>
          </div>

          <h3>Tipo de venda</h3>

          <label className="field">
            <span>Como o produto será vendido?</span>
            <select
              value={form.tipoVenda}
              onChange={e => update('tipoVenda', e.target.value)}
            >
              <option value="UNIDADE">Por unidade</option>
              <option value="KIT">Por kit</option>
            </select>
          </label>

          {form.tipoVenda === 'KIT' && (
            <>
              <h3>Configuração do kit</h3>

              <div className="form-grid">
                <Field
                  label="Quantidade mínima de peças"
                  type="number"
                  required
                  value={form.quantidadeMinima}
                  onChange={v => update('quantidadeMinima', v)}
                />

                <Field
                  label="Preço fixo do kit (R$)"
                  type="number"
                  required
                  value={form.precoKit}
                  onChange={v => update('precoKit', v)}
                />
              </div>

              <label className="radio-line">
                <input
                  type="checkbox"
                  checked={form.permiteMistura}
                  onChange={e => update('permiteMistura', e.target.checked)}
                />
                Permitir misturar cores e tamanhos no kit
              </label>
            </>
          )}

          <h3>Cores, fotos e variantes</h3>

          <div className="stock-edit">
            <input
              value={newColor}
              onChange={e => setNewColor(e.target.value)}
              placeholder="Cadastrar nova cor"
            />
            <button
              type="button"
              className="button button-outline"
              onClick={addColor}
            >
              Adicionar cor
            </button>
          </div>

          <div className="stock-edit">
            <input
              value={newSize}
              onChange={e => setNewSize(e.target.value)}
              placeholder="Cadastrar novo tamanho"
            />
            <button
              type="button"
              className="button button-outline"
              onClick={addSize}
            >
              Adicionar tamanho
            </button>
          </div>

          {groups.map((group, groupIndex) => (
            <section
              className="admin-panel"
              key={group.key}
              style={{ marginTop: 16 }}
            >
              <div className="admin-toolbar">
                <h3>
                  {colors.find(c => String(c.id) === String(group.corId))?.nome
                    || `Cor ${groupIndex + 1}`}
                </h3>

                {groups.length > 1 && (
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() =>
                      setGroups(old => old.filter(g => g.key !== group.key))
                    }
                  >
                    <Trash2 size={15} /> Remover grupo
                  </button>
                )}
              </div>

              <label className="field">
                <span>Cor *</span>
                <select
                  required
                  value={group.corId}
                  onChange={e =>
                    updateGroup(group.key, { corId: e.target.value })
                  }
                >
                  <option value="">Selecione a cor</option>
                  {colors.filter(c => c.ativa).map(color => (
                    <option key={color.id} value={color.id}>
                      {color.nome}
                    </option>
                  ))}
                </select>
                {group.variants.some(v => v.id) && (
                  <small>
                    Ao salvar, a cor será atualizada nas variantes e fotos deste grupo.
                  </small>
                )}
              </label>

              {editingProduct && group.existingImages.length > 0 && (
                <div style={{ margin: '12px 0' }}>
                  <h4>Fotos cadastradas</h4>
                  {group.existingImages.map(image => (
                    <div
                      key={image.id}
                      className="stock-edit"
                      style={{ marginBottom: 8 }}
                    >
                      <a href={image.url} target="_blank" rel="noreferrer">
                        Foto #{image.id} — visualizar
                      </a>
                      <button
                        type="button"
                        className="button button-outline"
                        onClick={() => {
                          setRemovedImageIds(old =>
                            old.includes(image.id)
                              ? old.filter(id => id !== image.id)
                              : [...old, image.id]
                          );
                        }}
                      >
                        <Trash2 size={15} />
                        {removedImageIds.includes(image.id)
                          ? 'Manter foto'
                          : 'Remover foto'}
                      </button>
                      {removedImageIds.includes(image.id) && (
                        <small>Será excluída ao salvar.</small>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <label className="field">
                <span>Adicionar fotos a esta cor (até 5 MB cada)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={e =>
                    updateGroup(group.key, {
                      images: Array.from(e.target.files || []),
                    })
                  }
                />
                {group.images.length > 0 && (
                  <small>{group.images.length} nova(s) foto(s) selecionada(s)</small>
                )}
              </label>

              <h4>Tamanhos e estoque desta cor</h4>

              {group.variants.map(variant => (
                <div
                  className="form-grid"
                  key={variant.key}
                  style={{ marginBottom: 12 }}
                >
                  <label className="field">
                    <span>Tamanho *</span>
                    <select
                      required
                      value={variant.tamanhoId}
                      onChange={e =>
                        updateVariant(group.key, variant.key, {
                          tamanhoId: e.target.value,
                        })
                      }
                    >
                      <option value="">Selecione</option>
                      {sizes.filter(t => t.ativo).map(size => (
                        <option key={size.id} value={size.id}>
                          {size.nome}
                        </option>
                      ))}
                    </select>
                  </label>

                  <Field
                    label="SKU *"
                    required
                    value={variant.sku}
                    onChange={v =>
                      updateVariant(group.key, variant.key, { sku: v })
                    }
                  />

                  <Field
                    label={variant.id ? 'Estoque atual' : 'Estoque inicial'}
                    type="number"
                    required
                    value={variant.estoque}
                    onChange={v =>
                      updateVariant(group.key, variant.key, { estoque: v })
                    }
                  />

                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() =>
                      updateGroup(group.key, {
                        variants: group.variants.filter(
                          v => v.key !== variant.key
                        ),
                      })
                    }
                  >
                    <Trash2 size={15} /> Remover variante
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="button button-outline"
                onClick={() =>
                  updateGroup(group.key, {
                    variants: [...group.variants, novaVariante()],
                  })
                }
              >
                <Plus size={15} /> Adicionar tamanho
              </button>
            </section>
          ))}

          <button
            type="button"
            className="button button-outline"
            style={{ marginTop: 16 }}
            onClick={() => setGroups(old => [...old, novaCor()])}
          >
            <Plus size={16} /> Adicionar outra cor
          </button>

          <label className="radio-line">
            <input
              type="checkbox"
              checked={form.destaque}
              onChange={e => update('destaque', e.target.checked)}
            />
            Exibir como destaque na página inicial
          </label>

          {err && <div className="form-error">{err}</div>}

          <div className="stock-edit" style={{ marginTop: 16 }}>
            <button
              className="button button-red"
              disabled={saving}
              type="submit"
            >
              {saving
                ? 'Salvando...'
                : editingProduct
                  ? 'Salvar alterações'
                  : 'Salvar produto'}
            </button>

            <button
              className="button button-outline"
              type="button"
              disabled={saving}
              onClick={resetForm}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Tipo de venda</th>
              <th>Variantes / estoque</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td><b>{product.nome}</b></td>
                <td>{product.categoria?.nome || '—'}</td>
                <td>
                  {money(
                    product.tipoVenda === 'KIT'
                      ? product.precoKit ?? product.preco
                      : product.preco
                  )}
                </td>
                <td>
                  {product.tipoVenda === 'KIT'
                    ? `Kit mínimo: ${product.quantidadeMinima} peças`
                    : 'Unidade'}
                </td>
                <td>
                  {(product.variantes || []).length ? (
                    product.variantes.map(variant => (
                      <div className="stock-edit" key={variant.id}>
                        <span>
                          {variant.cor?.nome}/{variant.tamanho?.nome}
                        </span>
                        <input
                          aria-label="Quantidade em estoque"
                          type="number"
                          min="0"
                          defaultValue={variant.estoque}
                          onBlur={e => {
                            if (Number(e.target.value) !== variant.estoque) {
                              setStock(product, variant, e.target.value);
                            }
                          }}
                        />
                      </div>
                    ))
                  ) : (
                    <small>Sem variantes</small>
                  )}
                </td>
                <td>
                  <span
                    className={`status-pill ${
                      product.ativo ? 'active' : 'inactive'
                    }`}
                  >
                    {product.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td>
                  <div className="stock-edit">
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={() => openEditProduct(product)}
                    >
                      <Pencil size={15} /> Editar
                    </button>

                    <button
                      type="button"
                      className="button button-red"
                      onClick={() => deleteProduct(product)}
                    >
                      <Trash2 size={15} /> Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Estoque;
