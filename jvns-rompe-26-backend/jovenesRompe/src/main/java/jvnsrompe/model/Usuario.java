package jvnsrompe.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Table (name ="USUARIOS")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
public class Usuario {
    @Id
    @Column(name = "ID")
    private Long idUsuario;
    @Column(name = "NOMBRE_APELLIDO")
    private String nombreApellido;
    @Column(name = "TELEFONO")
    private Long numTelefono;
    @Column(name = "EDAD")
    private Integer edadUsuario;
    @Column(name = "DNI")
    private Long dniUsuario;
    @Column(name = "IGLESIA")
    private String iglesiaUsuario;
    @Column(name = "EMAIL")
    private String emailUsuario;
    @Column(name = "PROVINCIA")
    private String provUsuario;
    @Column(name = "LOCALIDAD")
    private String localidadUsuario;
    @Column(name = "RESTRICCION_ALIMENTARIA")
    private String restriccionAlimentaria;
    @Column (name = "OBSERVACIONES")
    private String observaciones;
}


