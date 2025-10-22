import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { OnInit } from '@angular/core';
import { Produto } from './services/produto';
import { IResult } from './models/IResult';
import { IProduct } from './models/IProduct';
import { IViaCep } from './models/IViaCep';
import { ViaCepService } from './services/viacep';

@Component({
  selector: 'app-root',
  standalone: true,  //componente independente (não precisa de um módulo)
  imports: [CommonModule, FormsModule, NgxMaskDirective],
  providers: [provideNgxMask()],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})

export class App implements OnInit {
  newProduct: IProduct = {
    product: '',
    price: 0,
    quantity: 1
  };

  // Guarda os produtos add

  cart: IProduct[] = [];
  indexEdit: number | null = null; // controla o índice do item que esta sendo editado
  successMessage: string | null = null;
  errorMessage: string | null = null;
  isDarkMode = false;
  cep: string = '';
  address: IViaCep | null = null;
  showCepModal: boolean = false;
  cepErrorMessage: string | null = null;

   //Reutilizavel 
  private clearMenssages(): void {
    setTimeout(() => {
      this.successMessage = null;
      this.errorMessage = null;
    }, 3000);

  }

  constructor(
    private product: Produto,
    private viaCepService: ViaCepService
  ) { }


  ngOnInit(): void {
    const compraFinalizada = sessionStorage.getItem('compraFinalizada');

    if (compraFinalizada === 'true') {
      sessionStorage.removeItem('compraFinalizada');
      this.cart = [];
      return; // não carrega os produtos do backend
    }

    this.loadProducts();

  }


  loadProducts(): void {
    this.product.getProducts().subscribe({
      next: (res) => {
        this.cart = (res.data as IProduct[]).map(p => ({ ...p, selected: false }));//map=> percorre cada produto e cria um novo objeto com todas as propriedades originais
        this.successMessage = res.message;
        this.clearMenssages();
      },
      error: (err) => {
        this.errorMessage = err.error?.friendlyErrorMessage || 'Erro ao carregar produtos.';
        this.clearMenssages();
      }
    });
  }

  // protected readonly title =('supermarket');

  //tema dark
  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    document.body.classList.toggle('dark-theme', this.isDarkMode);
  }


  //funcionalidades 

  AddProduct(): void {
    const sameProduct = this.cart.some(item => item.product.toLowerCase() === this.newProduct.product.toLowerCase()); //evita duplicacao

    if (sameProduct) {
      this.errorMessage = 'Este produto já foi adicionado ao carrinho.';
      this.successMessage = null;
      this.clearMenssages();

      return;
    }
    this.newProduct.price = parseFloat(this.newProduct.price.toString().replace(',', '.')); //converte preço para numero

    if (this.newProduct.product && this.newProduct.price > 0 && this.newProduct.quantity > 0) { //add poduto e reseta forms 
      this.product.addProduct(this.newProduct).subscribe({
        next: (res) => {
          this.successMessage = res.message;
          this.cart.push({ ...res.data as IProduct, selected: false });
          this.newProduct = { product: '', price: 0, quantity: 1 };
          this.clearMenssages();
          this.loadProducts();//atualiza a lista 


        },
        error: (err) => {
          this.errorMessage = err.error?.friendlyErrorMessage || 'Erro ao adicionar produto.';
          this.clearMenssages();
        }
      });
    }
    else {
      this.errorMessage = 'Preencha todos os campos!';
      this.successMessage = null;
      this.clearMenssages();
      return;
    }
  }

  DeleteProduct(index: number): void { //com base no index
    const productId = this.cart[index].id;
    this.product.deleteProduct(productId!).subscribe({
      next: (res) => {
        this.successMessage = res.message;
        this.cart.splice(index, 1);
        this.clearMenssages();
      },
      error: (err) => {
        this.errorMessage = err.error?.friendlyErrorMessage || 'Erro ao deletar produto.';
        this.clearMenssages();
      }
    });
  }

  UpdateProduct(product: IProduct): void {

    this.product.updateProduct(product).subscribe({
      next: (res) => {
        this.successMessage = res.message;
        this.indexEdit = null;
        this.clearMenssages();
        this.loadProducts();
      },
      error: (err) => {
        this.errorMessage = err.error?.friendlyErrorMessage || 'Erro ao atualizar produto.';
        this.clearMenssages();
      }
    });
  }

  //Calcula valor unitário × quantidade
  Calculate(product: IProduct): number {
    return product.price * product.quantity;
  }

  CalculateTotal(): number {
    return this.cart
      .filter(product => product.selected)
      //reduce -> soma todos os subtotais dos produtos, retorna o valor total 
      .reduce((sum, item) => sum + this.Calculate(item), 0);
  }

  Edit(index: number): void {
    this.indexEdit = index;

  }

  saveChanges(): void {

    if (this.indexEdit !== null) {
      const productToUpdate = this.cart[this.indexEdit];
      const isDuplicate = this.cart.some((item, index) =>
        index !== this.indexEdit &&
        item.product.trim().toLowerCase() === productToUpdate.product.trim().toLowerCase()
      );


      if (isDuplicate) {
        this.errorMessage = 'Já existe um produto com esse nome.';
        this.successMessage = null;
        this.clearMenssages();
        return;
      }


      this.product.updateProduct(productToUpdate).subscribe({
        next: (res) => {
          this.successMessage = res.message;
          this.indexEdit = null;
          this.clearMenssages();
          this.loadProducts();
        },
        error: (err) => {
          this.errorMessage = err.error?.friendlyErrorMessage || 'Erro ao atualizar produto.';
          this.clearMenssages();
        }
      });
    }
  }


  selectedAll(checked: boolean): void {
    this.cart.forEach(product => product.selected = checked);
  }

  //Finaliza a compra
  placeOrder() {
    const selectedItems = this.cart.filter(item => item.selected);

    this.clearMenssages();

    if (selectedItems.length === 0) {


      this.errorMessage = 'Selecione pelo menos um produto para finalizar a compra.';
      return;

    }
    this.showCepModal = true; //abre o modal
 }

  getAddress(): void {
    this.cepErrorMessage = null;
    const cepLimpo = this.cep.replace(/\D/g, ''); // remove traços e letras


    if (!cepLimpo || cepLimpo.length !== 8) {
      this.cepErrorMessage = 'CEP inválido. Digite um CEP com 8 dígitos.';
      this.address = null;
      return;
    }

    fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
      .then(response => response.json())
      .then(data => {

        if (data.erro) {
          this.cepErrorMessage = 'CEP não encontrado.';
          this.address = null;
        } else {
          this.address = data;
          this.cepErrorMessage = null;
        }

      })

      .catch(error => {
        console.error('Erro ao buscar o endereço:', error);
        this.cepErrorMessage = 'Erro ao buscar o endereço.';
        this.address = null;

      });
  }

  finalizarPedido(): void {

    const produtosSelecionados = this.cart.filter(item => item.selected);

    produtosSelecionados.forEach(produto => {
      if (produto.id) {
        this.product.deleteProduct(produto.id).subscribe();
      }
    });


    alert('Pedido finalizado com sucesso! Será entregue em: ' + this.address?.logradouro + ', ' + this.address?.bairro + ', ' + this.address?.localidade + ' - ' + this.address?.uf);

    this.cart = [];// limpa os selecionados
    this.showCepModal = false;
    this.address = null;
    this.cep = '';
    this.successMessage = 'Pedido confirmado!';

    sessionStorage.setItem('compraFinalizada', 'true'); // sinaliza que a compra foi finalizada
  }

}
