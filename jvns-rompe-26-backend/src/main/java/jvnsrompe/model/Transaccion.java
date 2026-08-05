package jvnsrompe.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Table(name ="TRANSACCION")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
public class Transaccion {
    @Id
    @Column(name ="ID_TRANSACCION")
    private Long idTransaccion;
    @JoinColumn(name =)
}
